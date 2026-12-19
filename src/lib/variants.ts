// Shared (client + server) helpers for product variants such as Size and Color.
import type { ProductDTO, ProductOption, ProductVariant } from "./types";

export const MAX_OPTIONS = 3;
export const MAX_OPTION_VALUES = 20;
export const MAX_VARIANTS = 100;

type WithVariants = Pick<ProductDTO, "options" | "variants">;

export function hasVariants(p: WithVariants): p is WithVariants & { options: ProductOption[]; variants: ProductVariant[] } {
  return !!p.options?.length && !!p.variants?.length;
}

/** "M / Blue" */
export function variantLabel(values: string[]) {
  return values.join(" / ");
}

/** Options whose values are best shown with the variant's photo (Color, Colour, Shade). */
export function isColorOption(name: string) {
  return /colou?r|shade|রং/i.test(name);
}

/** Every combination of option values, in option order. */
export function combinations(options: ProductOption[]): string[][] {
  return options.reduce<string[][]>(
    (acc, o) => acc.flatMap((combo) => o.values.map((v) => [...combo, v])),
    [[]]
  );
}

export const comboKey = (values: string[]) => values.join("\u0000");

/** Lowest & highest price across in-stock variants (falls back to all variants). */
export function priceRange(p: Pick<ProductDTO, "price" | "options" | "variants">) {
  if (!hasVariants(p)) return { min: p.price, max: p.price };
  const pool = p.variants.some((v) => v.stock > 0) ? p.variants.filter((v) => v.stock > 0) : p.variants;
  const prices = pool.map((v) => v.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/**
 * Summary fields stored on the product itself when it has variants:
 * cheapest variant's price (and its regular price), and total stock.
 */
export function variantSummary(variants: Pick<ProductVariant, "price" | "comparePrice" | "stock">[]) {
  const cheapest = variants.reduce((a, b) => (b.price < a.price ? b : a));
  return {
    price: cheapest.price,
    comparePrice: cheapest.comparePrice && cheapest.comparePrice > cheapest.price ? cheapest.comparePrice : null,
    stock: variants.reduce((s, v) => s + v.stock, 0),
  };
}
