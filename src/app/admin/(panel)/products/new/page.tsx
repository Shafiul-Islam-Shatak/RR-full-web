import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listCategoriesAdmin } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/StatusBadge";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const categories = await listCategoriesAdmin();
  return (
    <div>
      <Link href="/admin/products" className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Products
      </Link>
      <PageHeader title="Add product" />
      <ProductForm categories={categories} />
    </div>
  );
}
