"use client";

import { useEffect, useState } from "react";
import type { ProductDTO, ProductVariant } from "@/lib/types";
import { hasVariants, isColorOption, priceRange } from "@/lib/variants";
import { useProductView, useSelectedVariant } from "@/lib/product-view-store";
import { Price } from "@/components/ui/Price";
import { ProductImage } from "@/components/ui/ProductImage";
import { AddToCartButton } from "./AddToCartButton";
import { QuantityStepper } from "./QuantityStepper";

type Selection = (string | null)[];

const matches = (v: ProductVariant, sel: Selection) => sel.every((val, i) => val == null || v.options[i] === val);

/** Price shown under the title: follows the picked variant, otherwise "From ৳lowest". */
export function ProductPrice({ product }: { product: ProductDTO }) {
  const picked = useSelectedVariant(product._id);
  if (!hasVariants(product)) return <Price price={product.price} comparePrice={product.comparePrice} size="lg" />;
  if (picked) return <Price price={picked.price} comparePrice={picked.comparePrice} size="lg" />;
  const { min, max } = priceRange(product);
  return <Price price={min} comparePrice={product.comparePrice} size="lg" from={min !== max} />;
}

export function ProductPurchase({ product }: { product: ProductDTO }) {
  if (!hasVariants(product)) return <SimplePurchase product={product} />;
  return <VariantPurchase product={product as ProductDTO & Required<Pick<ProductDTO, "options" | "variants">>} />;
}

function StockNote({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="text-sm font-medium text-danger">Sold out</span>;
  return (
    <span className={`text-sm ${stock <= 5 ? "font-medium text-warning" : "text-success"}`}>
      {stock <= 5 ? `Only ${stock} left` : "In stock"}
    </span>
  );
}

function SimplePurchase({ product }: { product: ProductDTO }) {
  const [qty, setQty] = useState(1);
  const max = Math.min(20, product.stock);
  return (
    <div className="space-y-4">
      {product.stock > 0 && (
        <div className="flex items-center gap-4">
          <QuantityStepper value={qty} max={max} onChange={(n) => setQty(Math.max(1, Math.min(max, n)))} />
          <StockNote stock={product.stock} />
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <AddToCartButton product={product} qty={qty} variant="full" />
        {product.stock > 0 && <AddToCartButton product={product} qty={qty} buyNow />}
      </div>
    </div>
  );
}

function VariantPurchase({ product }: { product: ProductDTO & Required<Pick<ProductDTO, "options" | "variants">> }) {
  const { options, variants } = product;
  const select = useProductView((s) => s.select);
  // Start on the first variant that is in stock, so a price and photo show straight away.
  const [sel, setSel] = useState<Selection>(() => (variants.find((v) => v.stock > 0) ?? variants[0]).options);
  const [qty, setQty] = useState(1);

  const chosen = sel.every((v) => v != null) ? variants.find((v) => matches(v, sel)) ?? null : null;

  useEffect(() => {
    select(product._id, chosen);
  }, [select, product._id, chosen]);
  useEffect(() => () => select(product._id, null), [select, product._id]);

  /** Can this value still be bought, given what is picked in the other options? */
  const available = (i: number, value: string) =>
    variants.some((v) => v.stock > 0 && v.options[i] === value && matches(v, sel.map((s, j) => (j === i ? null : s))));

  function choose(i: number, value: string) {
    const next = sel.map((s, j) => (j === i ? value : s));
    if (variants.some((v) => v.stock > 0 && matches(v, next))) {
      setSel(next);
      return;
    }
    // That combination is sold out: keep the new value and switch the other options to one that is in stock.
    const fallback = variants
      .filter((v) => v.stock > 0 && v.options[i] === value)
      .sort((a, b) => b.options.filter((o, j) => o === next[j]).length - a.options.filter((o, j) => o === next[j]).length)[0];
    setSel(fallback ? fallback.options : next);
  }

  const stock = chosen?.stock ?? 0;
  const max = Math.max(1, Math.min(20, stock));
  const safeQty = Math.min(qty, max);
  const imageFor = (i: number, value: string) => variants.find((v) => v.options[i] === value && v.image)?.image;

  return (
    <div className="space-y-5">
      {options.map((opt, i) => {
        const color = isColorOption(opt.name);
        return (
          <fieldset key={opt.name}>
            <legend className="mb-2.5 text-sm">
              <span className="font-semibold">{opt.name}:</span>{" "}
              <span className="text-ink-soft">{sel[i] ?? "Choose one"}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {opt.values.map((value) => {
                const isOn = sel[i] === value;
                const ok = available(i, value);
                const img = color ? imageFor(i, value) : undefined;
                return (
                  <label
                    key={value}
                    className={`relative flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose/40 ${
                      img ? "pl-1.5" : ""
                    } ${isOn ? "border-rose bg-rose-50 text-ink" : "border-line bg-white text-ink hover:border-rose/60"} ${
                      ok ? "" : "border-dashed text-ink-soft"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`opt-${i}`}
                      value={value}
                      checked={isOn}
                      onChange={() => choose(i, value)}
                      className="sr-only"
                    />
                    {img && (
                      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-blush">
                        <ProductImage src={img} alt="" sizes="32px" />
                      </span>
                    )}
                    <span className={ok ? "" : "line-through decoration-ink-soft/60"}>{value}</span>
                    {!ok && <span className="sr-only">(sold out)</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {chosen && stock > 0 && (
        <div className="flex items-center gap-4">
          <QuantityStepper value={safeQty} max={max} onChange={(n) => setQty(Math.max(1, Math.min(max, n)))} />
          <StockNote stock={stock} />
        </div>
      )}
      {chosen && stock <= 0 && (
        <p className="text-sm font-medium text-danger" role="status">This option is sold out. Please choose another.</p>
      )}
      {chosen?.sku && <p className="text-xs text-ink-soft">SKU: {chosen.sku}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <AddToCartButton product={product} picked={chosen} qty={safeQty} variant="full" />
        {stock > 0 && <AddToCartButton product={product} picked={chosen} qty={safeQty} buyNow />}
      </div>
    </div>
  );
}
