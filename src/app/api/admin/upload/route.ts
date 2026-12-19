import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { put } from "@vercel/blob";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { IMAGE_TYPES, UPLOAD_DIR } from "@/lib/uploads";

// Vercel rejects request bodies over 4.5 MB, so keep each image under 4 MB (the uploader sends one per request).
const MAX_BYTES = 4 * 1024 * 1024;

/** Uploads to imgBB (https://api.imgbb.com) and returns the direct image link (https://i.ibb.co/…). */
async function uploadToImgbb(key: string, name: string, file: File): Promise<string> {
  const body = new FormData();
  body.append("image", file, file.name || name);
  body.append("name", name.replace(/\.[a-z]+$/, ""));
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(30_000),
  });
  const json = (await res.json().catch(() => null)) as { success?: boolean; data?: { url?: string }; error?: { message?: string } } | null;
  const url = json?.data?.url;
  if (!res.ok || !json?.success || !url?.startsWith("https://")) {
    throw new Error(`imgBB upload failed (${res.status}): ${json?.error?.message ?? "no image link returned"}`);
  }
  return url;
}

/**
 * Where images go, first match wins:
 * 1. imgBB when IMGBB_API_KEY is set — same links on your computer and the live site.
 * 2. Vercel Blob when BLOB_READ_WRITE_TOKEN is set (Vercel's own disk is not kept).
 * 3. The local UPLOAD_DIR folder (development / your own server).
 */
async function store(name: string, file: File): Promise<string> {
  const imgbbKey = process.env.IMGBB_API_KEY?.trim();
  if (imgbbKey) return uploadToImgbb(imgbbKey, name, file);
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`products/${name}`, file, { access: "public", contentType: file.type, addRandomSuffix: false });
    return blob.url;
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export async function POST(req: NextRequest) {
  const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const files = (form?.getAll("files") ?? []).filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "No files received" }, { status: 400 });

  if (process.env.VERCEL && !process.env.IMGBB_API_KEY && !process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Image storage is not set up yet. Add IMGBB_API_KEY in Vercel, or paste an image link instead." }, { status: 503 });
  }

  const urls: string[] = [];
  for (const file of files.slice(0, 10)) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return NextResponse.json({ error: `${file.name}: only JPG, PNG, WebP or AVIF images` }, { status: 415 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: `${file.name}: max 4 MB per image` }, { status: 413 });
    const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
    try {
      urls.push(await store(name, file));
    } catch (err) {
      console.error("Image upload failed", err);
      const detail = err instanceof Error && err.message.startsWith("imgBB") ? err.message : "Could not save the image. Please try again.";
      return NextResponse.json({ error: detail, urls }, { status: 502 });
    }
  }
  return NextResponse.json({ urls });
}
