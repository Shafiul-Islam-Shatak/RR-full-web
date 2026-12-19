import { Trash2 } from "lucide-react";
import { listCategoriesAdmin } from "@/lib/admin-data";
import { deleteCategoryAction } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/StatusBadge";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { ConfirmButton } from "@/components/admin/ui";
import { ProductImage } from "@/components/ui/ProductImage";

export default async function CategoriesPage() {
  const categories = await listCategoriesAdmin();
  return (
    <div className="space-y-6">
      <PageHeader title="Categories" description="Group products so customers can browse easily." />
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-4 font-semibold">Add a category</h2>
        <CategoryForm />
      </section>
      <section className="space-y-3">
        {categories.map((c) => (
          <details key={c._id} className="group rounded-2xl border border-line bg-white">
            <summary className="flex min-h-16 list-none items-center gap-4 p-4">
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
        ))}
        {categories.length === 0 && <p className="text-sm text-ink-soft">No categories yet.</p>}
      </section>
    </div>
  );
}
