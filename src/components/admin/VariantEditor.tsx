"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, Plus, X } from "lucide-react";
import type { ProductOption, ProductVariant } from "@/lib/types";
import { combinations, comboKey, MAX_OPTION_VALUES, MAX_OPTIONS, variantLabel } from "@/lib/variants";
import { ProductImage } from "@/components/ui/ProductImage";

type Row = { id?: string; price: string; comparePrice: string; stock: string; sku: string; image: string };

const SUGGESTED_NAMES = ["Size", "Color", "Shade", "Volume", "Weight", "Pack"];

/**
 * Lets the admin define options (e.g. Size: S, M, L · Color: Blue, Pink) and set price/stock/SKU/photo
 * for every combination. Submits everything as one hidden JSON field named "variants".
 */
export function VariantEditor({
  enabled,
  onToggle,
  initialOptions = [],
  initialVariants = [],
  images,
  basePrice,
}: {
  enabled: boolean;
  onToggle: (on: boolean) => void;
  initialOptions?: ProductOption[];
  initialVariants?: ProductVariant[];
  images: string[];
  basePrice?: number;
}) {
  const [options, setOptions] = useState<ProductOption[]>(
    initialOptions.length ? initialOptions : [{ name: "Size", values: [] }]
  );
  const [rows, setRows] = useState<Record<string, Row>>(() =>
    Object.fromEntries(
      initialVariants.map((v) => [
        comboKey(v.options),
        {
          id: v._id,
          price: String(v.price),
          comparePrice: v.comparePrice ? String(v.comparePrice) : "",
          stock: String(v.stock),
          sku: v.sku ?? "",
          image: v.image ?? "",
        },
      ])
    )
  );
  const [bulk, setBulk] = useState({ price: "", stock: "" });

  const usable = options.filter((o) => o.name.trim() && o.values.length);
  const combos = usable.length ? combinations(usable) : [];
  const rowFor = (combo: string[]): Row =>
    rows[comboKey(combo)] ?? { price: basePrice != null ? String(basePrice) : "", comparePrice: "", stock: "0", sku: "", image: "" };

  const setRow = (combo: string[], patch: Partial<Row>) =>
    setRows((r) => ({ ...r, [comboKey(combo)]: { ...rowFor(combo), ...patch } }));

  const setOption = (i: number, patch: Partial<ProductOption>) =>
    setOptions((o) => o.map((opt, j) => (j === i ? { ...opt, ...patch } : opt)));

  const payload = enabled
    ? JSON.stringify({
        options: usable.map((o) => ({ name: o.name.trim(), values: o.values })),
        variants: combos.map((combo) => {
          const r = rowFor(combo);
          return { id: r.id, options: combo, price: r.price, comparePrice: r.comparePrice, stock: r.stock, sku: r.sku, image: r.image };
        }),
      })
    : "";

  return (
    <section className="space-y-5 rounded-2xl border border-line bg-white p-5">
      <input type="hidden" name="variants" value={payload} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Variants</h2>
          <p className="mt-1 text-sm text-ink-soft">Sizes, colours or shades the customer chooses from, each with its own price and stock.</p>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium">
          <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} className="h-4 w-4 accent-rose" />
          This product has options
        </label>
      </div>

      {enabled && (
        <>
          <div className="space-y-3">
            {options.map((opt, i) => (
              <OptionRow
                key={i}
                index={i}
                option={opt}
                onChange={(patch) => setOption(i, patch)}
                onRemove={options.length > 1 ? () => setOptions((o) => o.filter((_, j) => j !== i)) : undefined}
              />
            ))}
            {options.length < MAX_OPTIONS && (
              <button
                type="button"
                className="btn-ghost min-h-11 px-3 text-sm"
                onClick={() =>
                  setOptions((o) => [...o, { name: o.some((x) => /colou?r/i.test(x.name)) ? "" : "Color", values: [] }])
                }
              >
                <Plus className="h-4 w-4" aria-hidden /> Add another option
              </button>
            )}
          </div>

          {combos.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-2 rounded-xl bg-cream p-3">
                <p className="w-full text-xs font-medium text-ink-soft">Fill every variant at once</p>
                <input
                  type="number"
                  min={0}
                  value={bulk.price}
                  onChange={(e) => setBulk((b) => ({ ...b, price: e.target.value }))}
                  placeholder="Price ৳"
                  aria-label="Price for all variants"
                  className="field w-32 py-2"
                />
                <input
                  type="number"
                  min={0}
                  value={bulk.stock}
                  onChange={(e) => setBulk((b) => ({ ...b, stock: e.target.value }))}
                  placeholder="Stock"
                  aria-label="Stock for all variants"
                  className="field w-28 py-2"
                />
                <button
                  type="button"
                  className="btn-outline min-h-11 px-4"
                  disabled={!bulk.price && !bulk.stock}
                  onClick={() => {
                    setRows((r) => {
                      const next = { ...r };
                      for (const c of combos) {
                        const cur = next[comboKey(c)] ?? rowFor(c);
                        next[comboKey(c)] = { ...cur, ...(bulk.price && { price: bulk.price }), ...(bulk.stock && { stock: bulk.stock }) };
                      }
                      return next;
                    });
                    setBulk({ price: "", stock: "" });
                  }}
                >
                  Apply to all
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="border-b border-line bg-cream text-left text-xs uppercase tracking-wide text-ink-soft">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Variant</th>
                      <th scope="col" className="px-2 py-2.5 font-semibold">Price ৳ *</th>
                      <th scope="col" className="px-2 py-2.5 font-semibold">Regular ৳</th>
                      <th scope="col" className="px-2 py-2.5 font-semibold">Stock *</th>
                      <th scope="col" className="px-2 py-2.5 font-semibold">SKU</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {combos.map((combo) => {
                      const r = rowFor(combo);
                      const label = variantLabel(combo);
                      return (
                        <tr key={comboKey(combo)}>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2.5">
                              <ImagePicker images={images} value={r.image} label={label} onChange={(image) => setRow(combo, { image })} />
                              <span className="font-medium">{label}</span>
                            </div>
                          </td>
                          <td className="px-2 py-2">
                            <input type="number" min={0} step={1} value={r.price} onChange={(e) => setRow(combo, { price: e.target.value })} aria-label={`${label} price`} className="field w-24 px-3 py-2" required />
                          </td>
                          <td className="px-2 py-2">
                            <input type="number" min={0} step={1} value={r.comparePrice} onChange={(e) => setRow(combo, { comparePrice: e.target.value })} aria-label={`${label} regular price`} className="field w-24 px-3 py-2" />
                          </td>
                          <td className="px-2 py-2">
                            <input type="number" min={0} step={1} value={r.stock} onChange={(e) => setRow(combo, { stock: e.target.value })} aria-label={`${label} stock`} className="field w-20 px-3 py-2" required />
                          </td>
                          <td className="px-2 py-2">
                            <input value={r.sku} onChange={(e) => setRow(combo, { sku: e.target.value })} aria-label={`${label} SKU`} className="field w-28 px-3 py-2" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-ink-soft">
                {combos.length} variant{combos.length === 1 ? "" : "s"}. Tap the photo box to choose which uploaded image shows when a customer picks that variant. Set stock to 0 for combinations you don’t sell.
              </p>
            </div>
          ) : (
            <p className="rounded-xl bg-cream p-4 text-sm text-ink-soft">Give the option a name and add at least one value (e.g. Small, Medium, Large) to see the variants.</p>
          )}
        </>
      )}
    </section>
  );
}

function OptionRow({
  index,
  option,
  onChange,
  onRemove,
}: {
  index: number;
  option: ProductOption;
  onChange: (patch: Partial<ProductOption>) => void;
  onRemove?: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const id = `opt-${index}`;

  function commit(raw = draft) {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = [...option.values];
    for (const v of parts) {
      if (next.some((x) => x.toLowerCase() === v.toLowerCase())) continue;
      if (next.length >= MAX_OPTION_VALUES) {
        setError(`Up to ${MAX_OPTION_VALUES} values per option.`);
        break;
      }
      next.push(v.slice(0, 40));
    }
    onChange({ values: next });
    setDraft("");
  }

  return (
    <div className="rounded-xl border border-line p-4">
      <div className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-start">
        <div>
          <label htmlFor={`${id}-name`} className="label">Option name</label>
          <input
            id={`${id}-name`}
            value={option.name}
            onChange={(e) => onChange({ name: e.target.value.slice(0, 30) })}
            list="option-name-suggestions"
            placeholder="Size"
            className="field py-2.5"
          />
          <datalist id="option-name-suggestions">
            {SUGGESTED_NAMES.map((n) => <option key={n} value={n} />)}
          </datalist>
        </div>
        <div>
          <label htmlFor={`${id}-values`} className="label">Values</label>
          <div className="field flex min-h-[46px] flex-wrap items-center gap-1.5 py-1.5">
            {option.values.map((v) => (
              <span key={v} className="inline-flex items-center gap-1 rounded-full bg-blush py-1 pl-3 pr-1 text-sm">
                {v}
                <button
                  type="button"
                  onClick={() => onChange({ values: option.values.filter((x) => x !== v) })}
                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white hover:text-danger"
                  aria-label={`Remove ${v}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <input
              id={`${id}-values`}
              value={draft}
              onChange={(e) => {
                setError("");
                if (e.target.value.includes(",")) commit(e.target.value);
                else setDraft(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commit();
                } else if (e.key === "Backspace" && !draft && option.values.length) {
                  onChange({ values: option.values.slice(0, -1) });
                }
              }}
              onBlur={() => commit()}
              placeholder={option.values.length ? "Add more…" : "Type a value, press Enter"}
              className="min-w-32 flex-1 bg-transparent py-1 text-sm outline-none"
            />
          </div>
          {error && <p className="mt-1 text-xs text-danger">{error}</p>}
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className="btn-ghost min-h-11 self-end px-3 text-sm text-danger" aria-label={`Remove option ${option.name || index + 1}`}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

function ImagePicker({ images, value, label, onChange }: { images: string[]; value: string; label: string; onChange: (src: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = value && images.includes(value) ? value : "";

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Photo for ${label}`}
        className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg border border-dashed border-line bg-cream text-ink-soft hover:border-rose hover:text-rose"
      >
        {current ? <ProductImage src={current} alt="" sizes="44px" /> : <ImageIcon className="h-4 w-4" aria-hidden />}
      </button>
      {open && (
        <div className="absolute left-0 top-12 z-20 w-64 rounded-xl border border-line bg-white p-3 shadow-lift">
          {images.length === 0 ? (
            <p className="text-xs text-ink-soft">Upload photos in the Images section first.</p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className={`flex aspect-square items-center justify-center rounded-lg border text-[11px] text-ink-soft ${!current ? "border-rose" : "border-line"}`}
              >
                None
              </button>
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => {
                    onChange(src);
                    setOpen(false);
                  }}
                  aria-label={`Use image ${i + 1}`}
                  aria-pressed={src === current}
                  className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-blush ${src === current ? "border-rose" : "border-transparent"}`}
                >
                  <ProductImage src={src} alt="" sizes="56px" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
