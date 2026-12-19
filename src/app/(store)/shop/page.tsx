import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/data";
import { SKIN_TYPES } from "@/lib/constants";
import { ProductGrid } from "@/components/store/ProductCard";
import { SortSelect } from "@/components/store/SortSelect";

export const metadata: Metadata = {
  title: "Shop skincare & cosmetics",
  description: "Browse authentic serums, creams, sunscreens, makeup and more. Cash on delivery across Bangladesh.",
};

type SP = { q?: string; category?: string; skin?: string; sort?: string; page?: string };

function hrefWith(base: SP, patch: Partial<SP>) {
  const merged: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) merged[k] = v;
  delete merged.page;
  if (patch.page) merged.page = patch.page;
  const qs = new URLSearchParams(merged).toString();
  return qs ? `/shop?${qs}` : "/shop";
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm transition-colors ${
        active ? "border-rose bg-rose text-white" : "border-line bg-white text-ink-soft hover:border-rose hover:text-rose"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const raw = await searchParams;
  const sp: SP = {};
  for (const k of ["q", "category", "skin", "sort", "page"] as const) {
    const v = raw[k];
    if (typeof v === "string" && v) sp[k] = v;
  }
  const page = Math.max(1, Number(sp.page) || 1);
  const [categories, result] = await Promise.all([
    getCategories(),
    getProducts({ q: sp.q, category: sp.category, skin: sp.skin, sort: sp.sort, page }),
  ]);
  const activeCategory = categories.find((c) => c.slug === sp.category);
  const title = sp.q ? `Results for “${sp.q}”` : activeCategory?.name ?? (sp.skin ? `For ${sp.skin} skin` : "All products");
  const { q, category, skin, sort } = sp;
  const keep = { q, category, skin, sort };

  return (
    <div className="container-x py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <Link href="/" className="hover:text-rose">Home</Link> <span aria-hidden>/</span> <span className="text-ink">Shop</span>
      </nav>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
          {activeCategory?.nameBn && <p className="font-bn mt-1 text-ink-soft">{activeCategory.nameBn}</p>}
          <p className="mt-1 text-sm text-ink-soft">{result.total} product{result.total === 1 ? "" : "s"}</p>
        </div>
        <SortSelect current={sort ?? "newest"} params={Object.fromEntries(Object.entries(keep).filter(([, v]) => v)) as Record<string, string>} />
      </div>

      <div className="mt-6 space-y-3">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Categories">
          <Chip href={hrefWith(keep, { category: undefined })} active={!category}>All</Chip>
          {categories.map((c) => (
            <Chip key={c._id} href={hrefWith(keep, { category: c.slug })} active={c.slug === category}>{c.name}</Chip>
          ))}
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Skin type">
          <span className="flex shrink-0 items-center pr-1 text-sm font-medium text-ink-soft">Skin type:</span>
          <Chip href={hrefWith(keep, { skin: undefined })} active={!skin}>Any</Chip>
          {SKIN_TYPES.map((s) => (
            <Chip key={s} href={hrefWith(keep, { skin: s })} active={s === skin}>{s}</Chip>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {result.items.length ? (
          <ProductGrid products={result.items} priorityCount={4} />
        ) : (
          <div className="card px-6 py-16 text-center">
            <p className="font-display text-xl">No products found</p>
            <p className="mt-2 text-ink-soft">Try a different search or browse all products.</p>
            <Link href="/shop" className="btn-primary mt-6">See all products</Link>
          </div>
        )}
      </div>

      {result.pages > 1 && (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
          {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={hrefWith(keep, { page: String(n) })}
              aria-current={n === page ? "page" : undefined}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-medium ${
                n === page ? "bg-ink text-white" : "border border-line bg-white hover:border-rose"
              }`}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
