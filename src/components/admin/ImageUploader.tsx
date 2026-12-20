"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, X } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";

/** Manages a list of image URLs; submits them as hidden inputs named `name`. */
export function ImageUploader({
  name,
  initial = [],
  max = 8,
  hint,
  onChange,
}: {
  name: string;
  initial?: string[];
  max?: number;
  /** Help text under the uploader; defaults to the product-photo tip. */
  hint?: string;
  /** Called whenever the list changes (used by the variant editor to offer these photos). */
  onChange?: (images: string[]) => void;
}) {
  const [images, setImages] = useState<string[]>(initial);
  useEffect(() => onChange?.(images), [images, onChange]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    // One request per photo keeps each request under the host's body-size limit.
    for (const f of Array.from(files).slice(0, max - images.length)) {
      if (f.size > 4 * 1024 * 1024) {
        setError(`${f.name} is larger than 4 MB. Please resize it and try again.`);
        continue;
      }
      const body = new FormData();
      body.append("files", f);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error ?? `Upload failed (${res.status})`);
          break;
        }
        setImages((prev) => [...prev, ...data.urls].slice(0, max));
      } catch {
        setError("Upload failed. Check your connection.");
        break;
      }
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function addUrl() {
    const u = url.trim();
    if (!/^https:\/\//.test(u)) {
      setError("Image link must start with https://");
      return;
    }
    setImages((prev) => [...prev, u].slice(0, max));
    setUrl("");
    setError("");
  }

  function move(i: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  return (
    <div className="space-y-3">
      {images.map((src) => (
        <input key={src} type="hidden" name={name} value={src} />
      ))}
      <div className={max === 1 ? "grid w-40 grid-cols-1" : "grid grid-cols-3 gap-3 sm:grid-cols-4"}>
        {images.map((src, i) => (
          <div key={src} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-blush">
            <ProductImage src={src} alt={`Image ${i + 1}`} sizes="160px" />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">Main</span>}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow disabled:opacity-30" aria-label="Move left">
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => setImages((p) => p.filter((x) => x !== src))} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-danger shadow" aria-label="Remove image">
                <X className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow disabled:opacity-30" aria-label="Move right">
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {images.length < max && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-sm text-ink-soft hover:border-rose hover:text-rose"
          >
            {busy ? <Loader2 className="h-6 w-6 animate-spin" aria-hidden /> : <ImagePlus className="h-6 w-6" aria-hidden />}
            {busy ? "Uploading…" : "Upload"}
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={max > 1} className="sr-only" onChange={(e) => upload(e.target.files)} aria-label="Upload images" />
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="…or paste an image link (https://)"
            aria-label="Image link"
            className="field py-2.5 pl-10"
          />
        </div>
        <button type="button" onClick={addUrl} className="btn-outline px-4">Add</button>
      </div>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <p className="text-xs text-ink-soft">{hint ?? "JPG, PNG or WebP, up to 4 MB each. Square photos (1:1) look best. The first image is the main one."}</p>
    </div>
  );
}
