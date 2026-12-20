import { listCategoriesAdmin } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/StatusBadge";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { CategoryList } from "@/components/admin/CategoryList";

export default async function CategoriesPage() {
  const categories = await listCategoriesAdmin();
  return (
    <div className="space-y-6">
      <PageHeader title="Categories" description="Group products so customers can browse easily. Drag the handle to change the order shown in the store." />
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-4 font-semibold">Add a category</h2>
        <CategoryForm />
      </section>
      <CategoryList categories={categories} />
    </div>
  );
}
