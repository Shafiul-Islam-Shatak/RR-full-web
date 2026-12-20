/**
 * Imports real products (e.g. copied from the Facebook page) from a JSON file.
 *   npm run import-products -- data/products.json
 *   npm run import-products -- data/products.json --dry-run   → validate only, write nothing
 *
 * Products are upserted by slug, so running the same file twice updates instead of duplicating.
 * Missing categories are created. Each image may be a local file path (relative to the JSON file)
 * or an http(s) URL; it is copied into UPLOAD_DIR and served from /uploads/<file>.
 * See data/products.example.json for the format.
 */
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { z } from "zod";
import { Category } from "../src/models/Category";
import { Product } from "../src/models/Product";
import { resolveDbName } from "../src/lib/db";
import { IMAGE_TYPES, MIME_BY_EXT, UPLOAD_DIR } from "../src/lib/uploads";
import { youtubeId, youtubeWatchUrl } from "../src/lib/youtube";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const ProductInput = z.object({
  name: z.string().min(1),
  nameBn: z.string().optional(),
  slug: z.string().optional(),
  category: z.string().min(1), // category name, e.g. "Skin Care"
  categoryBn: z.string().optional(),
  brand: z.string().optional(),
  size: z.string().optional(),
  sku: z.string().optional(),
  price: z.number().nonnegative(),
  comparePrice: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative().default(10),
  images: z.array(z.string()).default([]),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  howToUse: z.string().optional(),
  ingredients: z.string().optional(),
  videoUrl: z // YouTube link, stored as a normal watch link
    .string()
    .optional()
    .refine((v) => !v || youtubeId(v), "not a YouTube video link")
    .transform((v) => (v ? youtubeWatchUrl(youtubeId(v)!) : undefined)),
  skinTypes: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});
type ProductInput = z.infer<typeof ProductInput>;

const MAX_BYTES = 5 * 1024 * 1024;

/** Copies one image (URL or local path) into the uploads folder and returns its public URL. */
async function storeImage(src: string, baseDir: string): Promise<string> {
  if (src.startsWith("/uploads/") || src.startsWith("/demo/")) return src; // already served by the site
  let data: Buffer;
  let ext: string | undefined;
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`image ${src}: HTTP ${res.status}`);
    ext = IMAGE_TYPES[(res.headers.get("content-type") ?? "").split(";")[0].trim()];
    data = Buffer.from(await res.arrayBuffer());
  } else {
    const file = path.resolve(baseDir, src);
    ext = path.extname(file).slice(1).toLowerCase().replace("jpeg", "jpg");
    if (!MIME_BY_EXT[ext]) ext = undefined;
    data = await readFile(file);
  }
  if (!ext) throw new Error(`image ${src}: only JPG, PNG, WebP or AVIF`);
  if (data.length > MAX_BYTES) throw new Error(`image ${src}: larger than 5 MB`);
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), data);
  return `/uploads/${name}`;
}

async function main() {
  const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const dryRun = process.argv.includes("--dry-run");
  if (!file) throw new Error("Usage: npm run import-products -- <file.json> [--dry-run]");

  const raw = JSON.parse(await readFile(file, "utf8"));
  const parsed = z.array(ProductInput).safeParse(raw);
  if (!parsed.success) {
    console.error(z.prettifyError(parsed.error));
    process.exit(1);
  }
  const items: ProductInput[] = parsed.data;
  const slugs = items.map((p) => p.slug ?? slugify(p.name));
  const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
  if (dup) throw new Error(`Two products share the slug "${dup}". Give one of them its own "slug".`);
  console.log(`${items.length} products look valid.`);
  if (dryRun) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing. Add it to .env first.");
  const dbName = resolveDbName(uri);
  if (dbName === "test") throw new Error('Refusing to write to the "test" database; it holds another project.');
  await mongoose.connect(uri, { dbName });
  console.log(`Using database "${dbName}"`);
  await mkdir(UPLOAD_DIR, { recursive: true });

  const baseDir = path.dirname(path.resolve(file));
  const catCount = await Category.estimatedDocumentCount();
  let created = 0;
  let updated = 0;

  for (const [i, p] of items.entries()) {
    const catSlug = slugify(p.category);
    const cat = await Category.findOneAndUpdate(
      { slug: catSlug },
      { $setOnInsert: { name: p.category, nameBn: p.categoryBn, slug: catSlug, sortOrder: catCount + i + 1, active: true } },
      { upsert: true, new: true }
    );
    const images = [];
    for (const src of p.images) images.push(await storeImage(src, baseDir));

    const { category: _c, categoryBn: _cb, slug: _s, ...fields } = p;
    const res = await Product.updateOne(
      { slug: slugs[i] },
      { $set: { ...fields, slug: slugs[i], category: cat._id, images } },
      { upsert: true }
    );
    if (res.upsertedCount) created++;
    else updated++;
    console.log(`  ✓ ${p.name} (${images.length} image${images.length === 1 ? "" : "s"})`);
  }

  console.log(`Done: ${created} added, ${updated} updated.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  await mongoose.disconnect();
  process.exit(1);
});
