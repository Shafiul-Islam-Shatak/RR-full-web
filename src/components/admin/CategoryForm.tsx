"use client";

import { useEffect, useRef } from "react";
import { saveCategoryAction } from "@/app/admin/actions";
import type { CategoryDTO } from "@/lib/types";
import { Err, FormMessage, SubmitButton, useActionForm } from "./ui";

export function CategoryForm({ category, onDone }: { category?: CategoryDTO; onDone?: () => void }) {
  const { state, onSubmit, pending } = useActionForm(saveCategoryAction);
  const ref = useRef<HTMLFormElement>(null);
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
        <div>
          <label htmlFor={`c-sort-${id}`} className="label">Order</label>
          <input id={`c-sort-${id}`} name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`c-image-${id}`} className="label">Image link</label>
          <input id={`c-image-${id}`} name="image" defaultValue={c?.image} className="field" placeholder="/uploads/… or https://…" />
          <p className="mt-1 text-xs text-ink-soft">Tip: upload a photo on any product, then copy its link here.</p>
        </div>
      </div>
      <label className="flex min-h-10 items-center gap-2.5 text-sm">
        <input type="checkbox" name="active" defaultChecked={c?.active ?? true} className="h-4 w-4 accent-rose" /> Visible in store
      </label>
      <SubmitButton pending={pending}>{c ? "Save category" : "Add category"}</SubmitButton>
    </form>
  );
}
