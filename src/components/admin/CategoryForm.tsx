"use client";

import { useEffect, useRef, useState } from "react";
import { saveCategoryAction } from "@/app/admin/actions";
import type { CategoryDTO } from "@/lib/types";
import { Err, FormMessage, SubmitButton, useActionForm } from "./ui";
import { ImageUploader } from "./ImageUploader";

export function CategoryForm({ category, onDone }: { category?: CategoryDTO; onDone?: () => void }) {
  const { state, onSubmit, pending } = useActionForm(saveCategoryAction);
  const ref = useRef<HTMLFormElement>(null);
  // Clear the photo after adding a new category (form.reset() does not reach the uploader's state).
  const [seen, setSeen] = useState(state);
  const [uploaderKey, setUploaderKey] = useState(0);
  if (state !== seen) {
    setSeen(state);
    if (state?.ok && !category) setUploaderKey((k) => k + 1);
  }
  useEffect(() => {
    if (state?.ok) {
      if (!category) ref.current?.reset();
      onDone?.();
    }
  }, [state, category, onDone]);
  const c = category;
  const id = c?._id ?? "new";
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4">
      {c && <input type="hidden" name="id" value={c._id} />}
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`c-name-${id}`} className="label">Name *</label>
          <input id={`c-name-${id}`} name="name" defaultValue={c?.name} required className="field" placeholder="Skin Care" />
          <Err state={state} name="name" />
        </div>
        <div>
          <label htmlFor={`c-nameBn-${id}`} className="label">Bangla name</label>
          <input id={`c-nameBn-${id}`} name="nameBn" defaultValue={c?.nameBn} className="field font-bn" placeholder="ত্বকের যত্ন" />
        </div>
        <div>
          <label htmlFor={`c-slug-${id}`} className="label">URL slug</label>
          <input id={`c-slug-${id}`} name="slug" defaultValue={c?.slug} className="field" placeholder="auto from name" />
          <Err state={state} name="slug" />
        </div>
        <div className="sm:col-span-2">
          <span className="label">Image</span>
          <div className="max-w-sm">
            <ImageUploader
              key={uploaderKey}
              name="image"
              max={1}
              initial={c?.image ? [c.image] : []}
              hint="One photo, JPG, PNG or WebP up to 4 MB. Square (1:1) looks best. Remove it (×) to upload a different one."
            />
          </div>
        </div>
      </div>
      <label className="flex min-h-10 items-center gap-2.5 text-sm">
        <input type="checkbox" name="active" defaultChecked={c?.active ?? true} className="h-4 w-4 accent-rose" /> Visible in store
      </label>
      <SubmitButton pending={pending}>{c ? "Save category" : "Add category"}</SubmitButton>
    </form>
  );
}
