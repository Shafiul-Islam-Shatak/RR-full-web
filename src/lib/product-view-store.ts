"use client";

import { create } from "zustand";
import type { ProductVariant } from "./types";

/**
 * The variant the shopper has picked on a product page. Shared so the price and the photo gallery
 * (separate components) follow the size/colour picker. Keyed by product so it never leaks across pages.
 */
type ProductView = {
  productId: string | null;
  variant: ProductVariant | null;
  select: (productId: string, variant: ProductVariant | null) => void;
};

export const useProductView = create<ProductView>()((set) => ({
  productId: null,
  variant: null,
  select: (productId, variant) => set({ productId, variant }),
}));

/** The picked variant for this product, or null. */
export function useSelectedVariant(productId: string) {
  return useProductView((s) => (s.productId === productId ? s.variant : null));
}
