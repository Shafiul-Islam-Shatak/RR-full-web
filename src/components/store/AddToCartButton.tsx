"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import type { ProductDTO, ProductVariant } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

type Props = {
  product: Pick<ProductDTO, "_id" | "slug" | "name" | "images" | "size" | "price" | "stock" | "variants">;
  /** For products with variants: the size/colour the shopper picked (null = not picked yet). */
  picked?: ProductVariant | null;
  qty?: number;
  variant?: "card" | "full";
  buyNow?: boolean;
};

export function AddToCartButton({ product, picked, qty = 1, variant = "card", buyNow = false }: Props) {
  const add = useCart((s) => s.add);
  const openDrawer = useCart((s) => s.openDrawer);
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const needsPick = !!product.variants?.length && !picked;
  const soldOut = (picked ? picked.stock : product.stock) <= 0;

  function handle() {
    if (needsPick) return;
    add(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        image: picked?.image || product.images[0],
        size: product.size,
        ...(picked && { variantId: picked._id, variant: variantLabel(picked.options) }),
        price: picked ? picked.price : product.price,
        stock: picked ? picked.stock : product.stock,
      },
      qty
    );
    if (buyNow) {
      router.push("/checkout");
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
    if (variant === "full") openDrawer();
  }

  if (buyNow) {
    return (
      <button type="button" onClick={handle} disabled={soldOut || needsPick} className="btn-dark w-full">
        Buy now
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={soldOut || needsPick}
      aria-label={soldOut ? `${product.name} is sold out` : needsPick ? `Choose options for ${product.name}` : `Add ${product.name} to cart`}
      className={variant === "full" ? "btn-primary w-full" : "btn-primary w-full min-h-10 px-4 text-[13px]"}
    >
      {soldOut ? (
        "Sold out"
      ) : needsPick ? (
        "Choose options"
      ) : added ? (
        <>
          <Check className="h-4 w-4" aria-hidden /> Added
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" aria-hidden /> Add to cart
        </>
      )}
    </button>
  );
}
