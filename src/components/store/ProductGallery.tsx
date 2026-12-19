"use client";

import { useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { useSelectedVariant } from "@/lib/product-view-store";

export function ProductGallery({ images, name, productId }: { images: string[]; name: string; productId: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];

  // Jump to the photo of the size/colour the shopper picks (adjusting state during render, no effect needed).
  const variantImage = useSelectedVariant(productId)?.image ?? null;
  const [shownFor, setShownFor] = useState<string | null>(null);
  if (variantImage !== shownFor) {
    setShownFor(variantImage);
    const i = variantImage ? list.indexOf(variantImage) : -1;
    if (i >= 0) setActive(i);
  }
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-[1.75rem] border border-line bg-blush">
        <ProductImage src={list[active]} alt={name} sizes="(min-width:1024px) 50vw, 100vw" priority />
      </div>
      {list.length > 1 && (
        <div className="flex gap-3 overflow-x-auto">
          {list.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={i === active}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-blush ${i === active ? "border-rose" : "border-transparent"}`}
            >
              <ProductImage src={src} alt="" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
