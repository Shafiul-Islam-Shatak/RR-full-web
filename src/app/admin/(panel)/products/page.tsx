import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { listProductsAdmin } from "@/lib/admin-data";
import { taka } from "@/lib/format";
import { PageHeader } from "@/components/admin/StatusBadge";
import { ProductImage } from "@/components/ui/ProductImage";
import { FeaturedSwitch, ProductRowActions } from "@/components/admin/ProductRowActions";

export default async function ProductsAdminPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Number(sp.page) || 1;
  const data = await listProductsAdmin({ q, page });

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${data.total} product${data.total === 1 ? "" : "s"}`}
        action={
          <Link href="/admin/products/new" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden /> Add product
          </Link>
        }
      />
      <form className="relative mb-4 max-w-sm" role="search">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
        <label htmlFor="q" className="sr-only">Search products</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search name, brand, SKU" className="field py-2.5 pl-10" />
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {data.items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-ink-soft">No products yet.</p>
            <Link href="/admin/products/new" className="btn-primary mt-4">Add your first product</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-line bg-cream text-left text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Product</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Price</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Stock</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Sold</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Featured</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((p) => (
                  <tr key={p._id} className="hover:bg-cream">
                    <td className="px-4 py-3">
                      <Link href={`/admin/products/${p._id}`} className="flex items-center gap-3">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-blush">
                          <ProductImage src={p.images[0]} alt="" sizes="48px" />
                        </span>
                        <span>
                          <span className="block font-medium hover:text-rose">{p.name}</span>
                          <span className="block text-xs text-ink-soft">{[p.brand, p.size, p.variants?.length ? `${p.variants.length} variants` : ""].filter(Boolean).join(" · ")}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{p.category?.name ?? "—"}</td>
                    <td className="px-4 py-3 font-medium tabular-nums">{taka(p.price)}</td>
                    <td className={`px-4 py-3 font-medium tabular-nums ${p.stock === 0 ? "text-danger" : p.stock <= 5 ? "text-warning" : ""}`}>{p.stock}</td>
                    <td className="px-4 py-3 tabular-nums text-ink-soft">{p.sold}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>
                        {p.active ? "Visible" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-3 py-1">
                      <FeaturedSwitch id={p._id} name={p.name} featured={p.featured} />
                    </td>
                    <td className="px-2 py-1">
                      <ProductRowActions id={p._id} name={p.name} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data.pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pagination">
          {data.page > 1 && <Link href={`/admin/products?${new URLSearchParams({ ...(q && { q }), page: String(data.page - 1) })}`} className="btn-outline">Previous</Link>}
          <span className="text-sm text-ink-soft">Page {data.page} of {data.pages}</span>
          {data.page < data.pages && <Link href={`/admin/products?${new URLSearchParams({ ...(q && { q }), page: String(data.page + 1) })}`} className="btn-outline">Next</Link>}
        </nav>
      )}
    </div>
  );
}
