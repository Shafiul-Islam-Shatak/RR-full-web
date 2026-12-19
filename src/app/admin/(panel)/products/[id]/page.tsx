import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Copy, ExternalLink, Trash2 } from "lucide-react";
import { getProductAdmin, listCategoriesAdmin } from "@/lib/admin-data";
import { deleteProductAction, duplicateProductAction } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/StatusBadge";
import { ProductForm } from "@/components/admin/ProductForm";
import { ConfirmButton } from "@/components/admin/ui";

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const [product, categories] = await Promise.all([getProductAdmin(id), listCategoriesAdmin()]);
  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Products
      </Link>
      <PageHeader
        title={product.name}
        action={
          <div className="flex flex-wrap gap-2">
            {product.active && (
              <Link href={`/product/${product.slug}`} target="_blank" className="btn-outline min-h-10 px-4">
                <ExternalLink className="h-4 w-4" aria-hidden /> View
              </Link>
            )}
            <form action={duplicateProductAction}>
              <input type="hidden" name="id" value={product._id} />
              <button type="submit" className="btn-outline min-h-10 px-4">
                <Copy className="h-4 w-4" aria-hidden /> Duplicate
              </button>
            </form>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={product._id} />
              <ConfirmButton message="Delete this product permanently? Past orders keep their copy." className="btn min-h-10 border border-danger/30 bg-white px-4 text-danger hover:bg-danger/5">
                <Trash2 className="h-4 w-4" aria-hidden /> Delete
              </ConfirmButton>
            </form>
          </div>
        }
      />
      {sp.created && <p role="status" className="mb-4 rounded-xl bg-success/10 px-4 py-3 text-sm text-success">Product created.</p>}
      {sp.duplicated && (
        <p role="status" className="mb-4 rounded-xl bg-success/10 px-4 py-3 text-sm text-success">
          Copy created. It is <b>hidden from the store</b> — change the name, photos or variants, tick “Visible in store”, then save.
        </p>
      )}
      <ProductForm key={product._id} product={{ ...product, category: product.category ? String(product.category) : null }} categories={categories} />
    </div>
  );
}
