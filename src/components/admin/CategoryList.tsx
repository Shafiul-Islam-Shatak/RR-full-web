"use client";

import { useState, useTransition } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { deleteCategoryAction, reorderCategoriesAction } from "@/app/admin/actions";
import type { CategoryDTO } from "@/lib/types";
import { ProductImage } from "@/components/ui/ProductImage";
import { CategoryForm } from "./CategoryForm";
import { ConfirmButton } from "./ui";

type Item = CategoryDTO & { productCount: number };
type Status = "idle" | "saving" | "saved" | "error";

/** Rows only move up and down. */
const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/** Category rows that can be reordered by dragging the handle (mouse, touch or keyboard). Saves on drop. */
export function CategoryList({ categories }: { categories: Item[] }) {
  const [items, setItems] = useState(categories);
  const [status, setStatus] = useState<Status>("idle");
  const [, startTransition] = useTransition();

  // Pick up server changes (new, edited or deleted categories).
  const [synced, setSynced] = useState(categories);
  if (synced !== categories) {
    setSynced(categories);
    setItems(categories);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const before = items;
    const from = items.findIndex((c) => c._id === active.id);
    const to = items.findIndex((c) => c._id === over.id);
    const next = arrayMove(items, from, to);
    setItems(next);
    setStatus("saving");
    startTransition(async () => {
      try {
        const res = await reorderCategoriesAction(next.map((c) => c._id));
        if (!res.ok) throw new Error("rejected");
        setStatus("saved");
      } catch {
        setItems(before);
        setStatus("error");
      }
    });
  }

  if (items.length === 0) return <p className="text-sm text-ink-soft">No categories yet.</p>;

  return (
    <section className="space-y-3" aria-label="Categories">
      <p className="min-h-5 text-sm text-ink-soft" role="status" aria-live="polite">
        {status === "saving" && "Saving order…"}
        {status === "saved" && <span className="text-success">Order saved. The store shows categories in this order.</span>}
        {status === "error" && <span className="text-danger">Could not save the order. Please try again.</span>}
      </p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} modifiers={[verticalOnly]}>
        <SortableContext items={items.map((c) => c._id)} strategy={verticalListSortingStrategy}>
          <ol className="space-y-3">
            {items.map((c, i) => (
              <SortableRow key={c._id} category={c} position={i + 1} />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </section>
  );
}

function SortableRow({ category: c, position }: { category: Item; position: number }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: c._id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative ${isDragging ? "z-10 opacity-90 shadow-lg" : ""}`}
    >
      <details className="group rounded-2xl border border-line bg-white">
        <summary className="flex min-h-16 list-none items-center gap-3 p-4 sm:gap-4">
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            onClick={(e) => e.preventDefault()}
            aria-label={`Drag to reorder ${c.name} (position ${position})`}
            className="-my-2 -ml-2 flex h-11 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-ink-soft hover:bg-cream hover:text-ink active:cursor-grabbing"
          >
            <GripVertical className="h-5 w-5" aria-hidden />
          </button>
          <span className="w-5 shrink-0 text-center text-sm font-semibold text-ink-soft" aria-hidden>{position}</span>
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-blush">
            <ProductImage src={c.image} alt="" sizes="48px" />
          </span>
          <span className="flex-1">
            <span className="block font-medium">{c.name} {c.nameBn && <span className="font-bn text-ink-soft">· {c.nameBn}</span>}</span>
            <span className="block text-xs text-ink-soft">/{c.slug} · {c.productCount} products · {c.active ? "Visible" : "Hidden"}</span>
          </span>
          <span className="text-sm font-medium text-rose group-open:hidden">Edit</span>
          <span className="hidden text-sm font-medium text-ink-soft group-open:inline">Close</span>
        </summary>
        <div className="space-y-4 border-t border-line p-4">
          <CategoryForm category={c} />
          <form action={deleteCategoryAction} className="border-t border-line pt-4">
            <input type="hidden" name="id" value={c._id} />
            <ConfirmButton message={`Delete "${c.name}"? Its products stay but lose this category.`} className="btn min-h-10 px-0 text-danger hover:underline">
              <Trash2 className="h-4 w-4" aria-hidden /> Delete category
            </ConfirmButton>
          </form>
        </div>
      </details>
    </li>
  );
}
