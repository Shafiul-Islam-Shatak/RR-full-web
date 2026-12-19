"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { Copy, Loader2, Pencil } from "lucide-react";
import { duplicateProductAction, setProductFeaturedAction } from "@/app/admin/actions";

/** On/off switch that saves immediately; flips instantly and rolls back if saving fails. */
export function FeaturedSwitch({ id, name, featured }: { id: string; name: string; featured: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(featured);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function toggle() {
    const next = !optimistic;
    setFailed(false);
    startTransition(async () => {
      setOptimistic(next);
      const res = await setProductFeaturedAction(id, next).catch(() => ({ ok: false }));
      if (!res.ok) setFailed(true);
    });
  }

  return (
    <div className="flex flex-col items-start">
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-label={`Featured on home page: ${name}`}
        title={optimistic ? "Featured on home page — click to remove" : "Not featured — click to feature on home page"}
        onClick={toggle}
        disabled={pending}
        className="group flex min-h-11 items-center px-1 disabled:cursor-wait"
      >
        <span
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-rose/40 group-focus-visible:ring-offset-2 ${
            optimistic ? "bg-gold" : "bg-stone-300"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${optimistic ? "translate-x-[22px]" : "translate-x-0.5"}`}
          />
        </span>
      </button>
      {failed && <span className="text-xs text-danger" role="alert">Not saved</span>}
    </div>
  );
}

function DuplicateButton({ name }: { name: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={`Duplicate ${name}`}
      title="Duplicate — makes a hidden copy you can edit"
      className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-blush hover:text-rose disabled:cursor-wait"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
    </button>
  );
}

export function ProductRowActions({ id, name }: { id: string; name: string }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Link
        href={`/admin/products/${id}`}
        aria-label={`Edit ${name}`}
        title="Edit"
        className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-blush hover:text-rose"
      >
        <Pencil className="h-4 w-4" aria-hidden />
      </Link>
      <form action={duplicateProductAction}>
        <input type="hidden" name="id" value={id} />
        <DuplicateButton name={name} />
      </form>
    </div>
  );
}
