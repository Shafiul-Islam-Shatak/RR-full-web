"use client";

import { useState } from "react";
import { saveProductAction } from "@/app/admin/actions";
import { SKIN_TYPES } from "@/lib/constants";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import { Err, FormMessage, SubmitButton, useActionForm } from "./ui";
import { ImageUploader } from "./ImageUploader";
import { VariantEditor } from "./VariantEditor";

type Initial = Partial<Omit<ProductDTO, "category">> & { category?: string | null };

export function ProductForm({ product, categories }: { product?: Initial; categories: CategoryDTO[] }) {
  const { state, onSubmit, pending } = useActionForm(saveProductAction);
  const p = product ?? {};
  const [hasVariants, setHasVariants] = useState(!!p.variants?.length);
  const [images, setImages] = useState<string[]>(p.images ?? []);
  const f = (k: string) => ({ id: `p-${k}`, name: k, "aria-invalid": state?.errors?.[k] ? true : undefined });

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_360px]">
      {p._id && <input type="hidden" name="id" value={p._id} />}
      <div className="space-y-6">
        <FormMessage state={state} />
        <section className="space-y-5 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-semibold">Basic info</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="p-name" className="label">Product name *</label>
              <input {...f("name")} defaultValue={p.name} required className="field" placeholder="e.g. Vitamin C Brightening Serum" />
              <Err state={state} name="name" />
            </div>
            <div>
              <label htmlFor="p-nameBn" className="label">Bangla name</label>
              <input {...f("nameBn")} defaultValue={p.nameBn} className="field font-bn" placeholder="ভিটামিন সি সিরাম" />
            </div>
            <div>
              <label htmlFor="p-slug" className="label">URL slug</label>
              <input {...f("slug")} defaultValue={p.slug} className="field" placeholder="auto from name" />
              <Err state={state} name="slug" />
            </div>
            <div>
              <label htmlFor="p-brand" className="label">Brand</label>
              <input {...f("brand")} defaultValue={p.brand} className="field" />
            </div>
            <div>
              <label htmlFor="p-size" className="label">Size / volume</label>
              <input {...f("size")} defaultValue={p.size} className="field" placeholder="30ml, 50g" />
            </div>
          </div>
          <div>
            <label htmlFor="p-shortDescription" className="label">Short description</label>
            <textarea {...f("shortDescription")} defaultValue={p.shortDescription} rows={2} className="field" placeholder="One or two lines shown near the price" />
          </div>
          <div>
            <label htmlFor="p-description" className="label">Full description</label>
            <textarea {...f("description")} defaultValue={p.description} rows={6} className="field" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="p-howToUse" className="label">How to use</label>
              <textarea {...f("howToUse")} defaultValue={p.howToUse} rows={4} className="field" />
            </div>
            <div>
              <label htmlFor="p-ingredients" className="label">Ingredients</label>
              <textarea {...f("ingredients")} defaultValue={p.ingredients} rows={4} className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="p-videoUrl" className="label">YouTube video link</label>
            <input {...f("videoUrl")} type="url" inputMode="url" defaultValue={p.videoUrl} className="field" placeholder="https://www.youtube.com/watch?v=… or https://youtu.be/…" />
            <p className="mt-1 text-xs text-ink-soft">Optional. Shown on the product page under the details. Shorts links work too.</p>
            <Err state={state} name="videoUrl" />
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-semibold">Images</h2>
          <ImageUploader name="images" initial={p.images ?? []} onChange={setImages} />
        </section>

        <VariantEditor
          enabled={hasVariants}
          onToggle={setHasVariants}
          initialOptions={p.options}
          initialVariants={p.variants}
          images={images}
          basePrice={p.price}
        />
        <Err state={state} name="variants" />
      </div>

      <div className="space-y-6">
        <section className="space-y-5 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-semibold">Price & stock</h2>
          {hasVariants ? (
            <p className="rounded-xl bg-cream p-4 text-sm text-ink-soft">
              Price and stock are set for each variant in the <b className="text-ink">Variants</b> section. The store shows the lowest price as “From ৳…”.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="p-price" className="label">Price (৳) *</label>
                <input {...f("price")} type="number" min={0} step={1} defaultValue={p.price} required className="field" />
                <Err state={state} name="price" />
              </div>
              <div>
                <label htmlFor="p-comparePrice" className="label">Regular price</label>
                <input {...f("comparePrice")} type="number" min={0} step={1} defaultValue={p.comparePrice ?? ""} className="field" placeholder="before discount" />
              </div>
              <div>
                <label htmlFor="p-stock" className="label">Stock *</label>
                <input {...f("stock")} type="number" min={0} step={1} defaultValue={p.stock ?? 0} required className="field" />
                <Err state={state} name="stock" />
              </div>
              <div>
                <label htmlFor="p-sku" className="label">SKU</label>
                <input {...f("sku")} defaultValue={p.sku} className="field" />
              </div>
            </div>
          )}
        </section>

        <section className="space-y-5 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-semibold">Organise</h2>
          <div>
            <label htmlFor="p-category" className="label">Category</label>
            <select {...f("category")} defaultValue={p.category ?? ""} className="field">
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <Err state={state} name="category" />
          </div>
          <fieldset>
            <legend className="label">Suitable skin types</legend>
            <div className="grid grid-cols-2 gap-2">
              {SKIN_TYPES.map((s) => (
                <label key={s} className="flex min-h-10 items-center gap-2 text-sm">
                  <input type="checkbox" name="skinTypes" value={s} defaultChecked={p.skinTypes?.includes(s)} className="h-4 w-4 accent-rose" />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="p-tags" className="label">Search tags</label>
            <input {...f("tags")} defaultValue={p.tags?.join(", ")} className="field" placeholder="serum, glow, korean" />
          </div>
          <div className="space-y-2 border-t border-line pt-4">
            <label className="flex min-h-10 items-center gap-2.5 text-sm">
              <input type="checkbox" name="active" defaultChecked={p.active ?? true} className="h-4 w-4 accent-rose" />
              Visible in store
            </label>
            <label className="flex min-h-10 items-center gap-2.5 text-sm">
              <input type="checkbox" name="featured" defaultChecked={p.featured ?? false} className="h-4 w-4 accent-rose" />
              Featured on home page
            </label>
          </div>
        </section>

        <SubmitButton className="btn-primary w-full" pending={pending}>{p._id ? "Save product" : "Create product"}</SubmitButton>
      </div>
    </form>
  );
}
