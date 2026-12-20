"use server";

import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { slugify } from "@/lib/format";
import { escapeRegex } from "@/lib/data";
import { applyStatusStockChange } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import { combinations, comboKey, MAX_OPTION_VALUES, MAX_OPTIONS, MAX_VARIANTS, variantLabel, variantSummary } from "@/lib/variants";
import { Admin } from "@/models/Admin";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Order } from "@/models/Order";
import { Coupon } from "@/models/Coupon";
import { Setting } from "@/models/Setting";
import { youtubeId, youtubeWatchUrl } from "@/lib/youtube";

export type ActionState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

function zodErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const i of error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
  return { ok: false, message: "Please fix the highlighted fields.", errors };
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const lines = (v: string) => v.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);

// ── Auth ────────────────────────────────────────────────────────────

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000)) {
    return { ok: false, message: "Too many login attempts. Please wait 15 minutes." };
  }
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "Enter your email and password." };

  await dbConnect();
  let admin = await Admin.findOne({ email });

  // First run: create the admin from .env.local if no admin exists yet
  if (!admin && (await Admin.estimatedDocumentCount()) === 0) {
    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (envEmail && envPass && email === envEmail && password === envPass) {
      admin = await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) });
    }
  }

  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return { ok: false, message: "Wrong email or password." };
  }

  const token = await createSessionToken({ sub: String(admin._id), email: admin.email });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  const next = str(fd, "next");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function changePasswordAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const session = await requireAdmin();
  await dbConnect();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 8) return { ok: false, errors: { next: "Use at least 8 characters." } };
  const admin = await Admin.findById(session.sub);
  if (!admin || !(await bcrypt.compare(current, admin.passwordHash))) {
    return { ok: false, errors: { current: "Current password is wrong." } };
  }
  admin.passwordHash = await bcrypt.hash(next, 12);
  await admin.save();
  return { ok: true, message: "Password updated." };
}

// ── Products ────────────────────────────────────────────────────────

const productSchema = z.object({
  name: z.string().min(2, "Name is required").max(160),
  nameBn: z.string().max(160).optional(),
  slug: z.string().max(180),
  category: z.string().optional(),
  brand: z.string().max(80).optional(),
  size: z.string().max(40).optional(),
  sku: z.string().max(60).optional(),
  price: z.coerce.number({ error: "Enter a price" }).int("Use whole taka").min(0),
  comparePrice: z.coerce.number().int().min(0).optional(),
  stock: z.coerce.number().int("Whole number").min(0),
  shortDescription: z.string().max(400).optional(),
  description: z.string().max(8000).optional(),
  howToUse: z.string().max(4000).optional(),
  ingredients: z.string().max(4000).optional(),
  videoUrl: z.string().max(300).optional(),
});

const optStr = z.string().trim().max(40).optional().transform((v) => v || undefined);
const variantsSchema = z.object({
  options: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Every option needs a name, e.g. Size").max(30),
        values: z.array(z.string().trim().min(1).max(40)).min(1, "Add at least one value to each option").max(MAX_OPTION_VALUES),
      })
    )
    .min(1, "Add at least one option, e.g. Size")
    .max(MAX_OPTIONS),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        options: z.array(z.string()),
        price: z.coerce.number({ error: "Enter a price for every variant" }).int("Use whole taka").min(0),
        comparePrice: z.union([z.literal(""), z.coerce.number().int().min(0)]).optional(),
        stock: z.coerce.number({ error: "Enter stock for every variant" }).int("Whole number").min(0),
        sku: optStr,
        image: z.string().max(500).optional(),
      })
    )
    .min(1)
    .max(MAX_VARIANTS, `Up to ${MAX_VARIANTS} variants per product`),
});

/** Parses the variant editor's JSON. Returns null when the product has no variants. */
function parseVariants(raw: string, images: string[]): { ok: true; value: { options: { name: string; values: string[] }[]; variants: Record<string, unknown>[] } | null } | { ok: false; error: string } {
  if (!raw) return { ok: true, value: null };
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Variants could not be read. Please reload the page." };
  }
  const parsed = variantsSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue.path[0] === "variants" && typeof issue.path[1] === "number" ? " (check the price and stock of every variant)" : "";
    return { ok: false, error: issue.message.startsWith("Invalid") ? `Please fill in every variant correctly${where}.` : issue.message };
  }
  const { options, variants } = parsed.data;
  const names = options.map((o) => o.name.toLowerCase());
  if (new Set(names).size !== names.length) return { ok: false, error: "Two options have the same name." };
  for (const o of options) {
    if (new Set(o.values.map((v) => v.toLowerCase())).size !== o.values.length) return { ok: false, error: `"${o.name}" has the same value twice.` };
  }
  const allowed = new Set(combinations(options).map(comboKey));
  if (allowed.size > MAX_VARIANTS) return { ok: false, error: `That makes ${allowed.size} variants; the limit is ${MAX_VARIANTS}. Remove some values.` };
  const seen = new Set<string>();
  const clean = [];
  for (const v of variants) {
    const key = comboKey(v.options);
    if (!allowed.has(key) || seen.has(key)) continue;
    seen.add(key);
    const comparePrice = typeof v.comparePrice === "number" && v.comparePrice > v.price ? v.comparePrice : undefined;
    clean.push({
      ...(v.id && isValidObjectId(v.id) ? { _id: v.id } : {}),
      options: v.options,
      price: v.price,
      comparePrice,
      stock: v.stock,
      sku: v.sku,
      image: v.image && images.includes(v.image) ? v.image : undefined,
    });
  }
  if (clean.length !== allowed.size) {
    const missing = combinations(options).find((c) => !seen.has(comboKey(c)));
    return { ok: false, error: `Set a price and stock for "${variantLabel(missing ?? [])}".` };
  }
  return { ok: true, value: { options, variants: clean } };
}

export async function saveProductAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const images = fd.getAll("images").map(String).filter((u) => u.startsWith("/") || u.startsWith("https://"));
  const variantResult = parseVariants(str(fd, "variants"), images);
  if (!variantResult.ok) return { ok: false, message: variantResult.error, errors: { variants: variantResult.error } };
  const withVariants = variantResult.value;
  const summary = withVariants ? variantSummary(withVariants.variants as { price: number; comparePrice?: number; stock: number }[]) : null;

  const parsed = productSchema.safeParse({
    name: str(fd, "name"),
    nameBn: str(fd, "nameBn") || undefined,
    slug: slugify(str(fd, "slug") || str(fd, "name")),
    category: str(fd, "category") || undefined,
    brand: str(fd, "brand") || undefined,
    size: str(fd, "size") || undefined,
    sku: summary ? undefined : str(fd, "sku") || undefined,
    price: summary ? summary.price : str(fd, "price"),
    comparePrice: summary ? summary.comparePrice ?? undefined : str(fd, "comparePrice") || undefined,
    stock: summary ? summary.stock : str(fd, "stock") || 0,
    shortDescription: str(fd, "shortDescription") || undefined,
    description: str(fd, "description") || undefined,
    howToUse: str(fd, "howToUse") || undefined,
    ingredients: str(fd, "ingredients") || undefined,
    videoUrl: str(fd, "videoUrl") || undefined,
  });
  if (!parsed.success) return zodErrors(parsed.error);
  const data = parsed.data;
  if (!data.slug) return { ok: false, errors: { slug: "Use English letters in the name or set a slug." } };
  if (data.category && !isValidObjectId(data.category)) return { ok: false, errors: { category: "Pick a category" } };
  if (data.comparePrice && data.comparePrice <= data.price) data.comparePrice = undefined;
  let videoUrl: string | null = null;
  if (data.videoUrl) {
    const vid = youtubeId(data.videoUrl);
    if (!vid) return { ok: false, errors: { videoUrl: "Paste a YouTube video link, e.g. https://youtu.be/…" } };
    videoUrl = youtubeWatchUrl(vid);
  }

  const doc = {
    ...data,
    sku: data.sku ?? null,
    options: withVariants?.options ?? [],
    variants: withVariants?.variants ?? [],
    category: data.category || null,
    comparePrice: data.comparePrice ?? null,
    videoUrl,
    images,
    skinTypes: fd.getAll("skinTypes").map(String),
    tags: lines(str(fd, "tags")),
    featured: fd.get("featured") === "on",
    active: fd.get("active") === "on",
  };

  await dbConnect();
  const clash = await Product.findOne({ slug: data.slug, ...(id ? { _id: { $ne: id } } : {}) }).select("_id").lean();
  if (clash) return { ok: false, errors: { slug: "Another product already uses this URL slug." } };

  if (id) {
    if (!isValidObjectId(id)) return { ok: false, message: "Product not found." };
    if (doc.variants.length) {
      // Keep each variant's id stable (orders point at it), even if the form didn't send it back.
      const existing = await Product.findById(id).select("variants._id variants.options").lean();
      const idByCombo = new Map((existing?.variants ?? []).map((v) => [comboKey(v.options), String(v._id)]));
      for (const v of doc.variants) {
        if (!v._id) {
          const known = idByCombo.get(comboKey(v.options as string[]));
          if (known) v._id = known;
        }
      }
    }
    await Product.updateOne({ _id: id }, { $set: doc });
    refresh();
    return { ok: true, message: "Product saved." };
  }
  const created = await Product.create(doc);
  redirect(`/admin/products/${created._id}?created=1`);
}

/** Copies a product (photos, variants, text, prices, stock) as a hidden draft and opens it for editing. */
export async function duplicateProductAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (!isValidObjectId(id)) redirect("/admin/products");
  await dbConnect();
  const src = await Product.findById(id).lean();
  if (!src) redirect("/admin/products");

  // Free slug: name-copy, name-copy-2, …
  const base = `${src.slug}-copy`.slice(0, 170);
  const taken = new Set(
    (await Product.find({ slug: new RegExp(`^${escapeRegex(base)}(-\\d+)?$`) }).select("slug").lean()).map((p) => p.slug)
  );
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

  const fields: Record<string, unknown> = { ...src };
  for (const k of ["_id", "__v", "createdAt", "updatedAt"]) delete fields[k];
  const copy = await Product.create({
    ...fields,
    name: `${src.name} (copy)`.slice(0, 160),
    slug,
    active: false, // stays out of the store until you review and switch it on
    featured: false,
    sold: 0,
    variants: (src.variants ?? []).map((v) => ({ options: v.options, price: v.price, comparePrice: v.comparePrice, stock: v.stock, sku: v.sku, image: v.image })),
  });
  redirect(`/admin/products/${copy._id}?duplicated=1`);
}

/** Featured on/off straight from the products list. */
export async function setProductFeaturedAction(id: string, featured: boolean): Promise<{ ok: boolean }> {
  await requireAdmin();
  if (!isValidObjectId(id)) return { ok: false };
  await dbConnect();
  const res = await Product.updateOne({ _id: id }, { $set: { featured: !!featured } });
  refresh();
  return { ok: res.matchedCount === 1 };
}

export async function deleteProductAction(fd: FormData) {
  await requireAdmin();
  await dbConnect();
  const id = str(fd, "id");
  if (isValidObjectId(id)) await Product.deleteOne({ _id: id });
  redirect("/admin/products");
}

// ── Categories ──────────────────────────────────────────────────────

export async function saveCategoryAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const slug = slugify(str(fd, "slug") || name);
  if (name.length < 2) return { ok: false, errors: { name: "Name is required" } };
  if (!slug) return { ok: false, errors: { slug: "Add an English slug, e.g. skin-care" } };
  await dbConnect();
  const clash = await Category.findOne({ slug, ...(id ? { _id: { $ne: id } } : {}) }).select("_id").lean();
  if (clash) return { ok: false, errors: { slug: "This slug is already used." } };
  const doc = {
    name,
    slug,
    nameBn: str(fd, "nameBn") || undefined,
    image: /^(\/|https:\/\/)/.test(str(fd, "image")) ? str(fd, "image") : undefined,
    active: fd.get("active") === "on",
  };
  // Order is set by drag-and-drop on the categories page; a new category goes to the end.
  if (id && isValidObjectId(id)) {
    // A removed photo must be unset; Mongoose drops undefined values from $set.
    const { image, ...rest } = doc;
    await Category.updateOne({ _id: id }, image ? { $set: doc } : { $set: rest, $unset: { image: 1 } });
  } else {
    const last = await Category.findOne().sort({ sortOrder: -1 }).select("sortOrder").lean();
    await Category.create({ ...doc, sortOrder: (last?.sortOrder ?? 0) + 1 });
  }
  refresh();
  return { ok: true, message: id ? "Category updated." : "Category added." };
}

export async function deleteCategoryAction(fd: FormData) {
  await requireAdmin();
  await dbConnect();
  const id = str(fd, "id");
  if (isValidObjectId(id)) {
    await Product.updateMany({ category: id }, { $set: { category: null } });
    await Category.deleteOne({ _id: id });
  }
  refresh();
}

/** Saves the category order from drag-and-drop: ids in display order, first = 1. */
export async function reorderCategoriesAction(ids: string[]): Promise<{ ok: boolean }> {
  await requireAdmin();
  if (!Array.isArray(ids) || ids.length > 500 || !ids.every((id) => typeof id === "string" && isValidObjectId(id))) return { ok: false };
  await dbConnect();
  if (ids.length) {
    await Category.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { sortOrder: i + 1 } } } })));
  }
  refresh();
  return { ok: true };
}

// ── Orders ──────────────────────────────────────────────────────────

export async function updateOrderAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  await dbConnect();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const paymentStatus = str(fd, "paymentStatus");
  const note = str(fd, "note").slice(0, 300);
  const adminNote = str(fd, "adminNote").slice(0, 2000);
  if (!isValidObjectId(id)) return { ok: false, message: "Order not found." };
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return { ok: false, message: "Invalid status." };
  if (!(PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) return { ok: false, message: "Invalid payment status." };

  const order = await Order.findById(id);
  if (!order) return { ok: false, message: "Order not found." };

  const nextStatus = status as (typeof ORDER_STATUSES)[number];
  if (order.status !== nextStatus) {
    order.stockRestored = await applyStatusStockChange(order, nextStatus);
    order.status = nextStatus;
    order.history.push({ status: nextStatus, note: note || undefined, at: new Date() });
  } else if (note) {
    order.history.push({ status: order.status, note, at: new Date() });
  }
  order.payment!.status = paymentStatus as (typeof PAYMENT_STATUSES)[number];
  order.adminNote = adminNote || undefined;
  await order.save();
  refresh();
  return { ok: true, message: "Order updated." };
}

// ── Coupons ─────────────────────────────────────────────────────────

const couponSchema = z.object({
  code: z.string().regex(/^[A-Z0-9_-]{3,30}$/, "3–30 letters/numbers, no spaces"),
  type: z.enum(["percent", "fixed"]),
  value: z.coerce.number().int().min(1, "Must be at least 1"),
  minOrder: z.coerce.number().int().min(0),
  maxDiscount: z.coerce.number().int().min(0),
  usageLimit: z.coerce.number().int().min(0),
  expiresAt: z.string().optional(),
});

export async function saveCouponAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = couponSchema.safeParse({
    code: str(fd, "code").toUpperCase(),
    type: str(fd, "type"),
    value: str(fd, "value"),
    minOrder: str(fd, "minOrder") || 0,
    maxDiscount: str(fd, "maxDiscount") || 0,
    usageLimit: str(fd, "usageLimit") || 0,
    expiresAt: str(fd, "expiresAt") || undefined,
  });
  if (!parsed.success) return zodErrors(parsed.error);
  if (parsed.data.type === "percent" && parsed.data.value > 90) return { ok: false, errors: { value: "Max 90%" } };
  await dbConnect();
  if (await Coupon.exists({ code: parsed.data.code })) return { ok: false, errors: { code: "This code already exists." } };
  await Coupon.create({
    ...parsed.data,
    expiresAt: parsed.data.expiresAt ? new Date(`${parsed.data.expiresAt}T23:59:59+06:00`) : undefined,
  });
  refresh();
  return { ok: true, message: `Coupon ${parsed.data.code} created.` };
}

export async function toggleCouponAction(fd: FormData) {
  await requireAdmin();
  await dbConnect();
  const id = str(fd, "id");
  if (isValidObjectId(id)) await Coupon.updateOne({ _id: id }, [{ $set: { active: { $not: "$active" } } }]);
  refresh();
}

export async function deleteCouponAction(fd: FormData) {
  await requireAdmin();
  await dbConnect();
  const id = str(fd, "id");
  if (isValidObjectId(id)) await Coupon.deleteOne({ _id: id });
  refresh();
}

// ── Settings ────────────────────────────────────────────────────────

const settingsSchema = z.object({
  storeName: z.string().min(1).max(80),
  tagline: z.string().max(200),
  phone: z.string().max(30),
  whatsapp: z.string().max(30),
  email: z.union([z.literal(""), z.email("Invalid email")]),
  address: z.string().max(300),
  facebookUrl: z.union([z.literal(""), z.url("Must be a full link starting with https://")]),
  instagramUrl: z.union([z.literal(""), z.url("Must be a full link starting with https://")]),
  announcement: z.string().max(200),
  deliveryDhaka: z.coerce.number().int().min(0),
  deliveryOutside: z.coerce.number().int().min(0),
  freeDeliveryMin: z.coerce.number().int().min(0),
  bkashNumber: z.string().max(20),
  nagadNumber: z.string().max(20),
  bkashQr: z.union([z.literal(""), z.string().max(500).regex(/^(\/|https:\/\/)/, "Upload the QR image again")]),
  nagadQr: z.union([z.literal(""), z.string().max(500).regex(/^(\/|https:\/\/)/, "Upload the QR image again")]),
  logo: z.union([z.literal(""), z.string().max(500).regex(/^(\/|https:\/\/)/, "Upload the logo again")]),
  heroImage: z.union([z.literal(""), z.string().max(500).regex(/^(\/|https:\/\/)/, "Upload the hero image again")]),
});

export async function saveSettingsAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const raw = Object.fromEntries(Object.keys(settingsSchema.shape).map((k) => [k, str(fd, k)]));
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return zodErrors(parsed.error);
  const toggles = {
    codEnabled: fd.get("codEnabled") === "on",
    bkashEnabled: fd.get("bkashEnabled") === "on",
    nagadEnabled: fd.get("nagadEnabled") === "on",
    showStoreNameWithLogo: fd.get("showStoreNameWithLogo") === "on",
  };
  if (!toggles.codEnabled && !(toggles.bkashEnabled && parsed.data.bkashNumber) && !(toggles.nagadEnabled && parsed.data.nagadNumber)) {
    return { ok: false, message: "Keep at least one payment method turned on (with a number for bKash/Nagad)." };
  }
  await dbConnect();
  await Setting.updateOne({ key: "store" }, { $set: { ...parsed.data, ...toggles } }, { upsert: true });
  refresh();
  return { ok: true, message: "Settings saved." };
}
