import Link from "next/link";
import type { ProductDTO } from "@/lib/types";
import { discountPercent } from "@/lib/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { Price } from "@/components/ui/Price";
import { AddToCartButton } from "./AddToCartButton";
import { hasVariants, priceRange } from "@/lib/variants";

export function ProductCard({ product, priority }: { product: ProductDTO; priority?: boolean }) {
  const off = discountPercent(product.price, product.comparePrice);
  const withOptions = hasVariants(product);
  const range = priceRange(product);
  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow duration-300 hover:shadow-lift">
      <Link href={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-blush">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-full bg-rose px-2.5 py-1 text-[11px] font-semibold text-white">-{off}%</span>}
          {product.stock <= 0 && <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white">Sold out</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        {product.brand && <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">{product.brand}</p>}
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-ink sm:text-[15px]">
          <Link href={`/product/${product.slug}`} className="hover:text-rose">
            {product.name}
          </Link>
        </h3>
        {withOptions ? (
          <p className="text-xs text-ink-soft">
            {product.options!.map((o) => `${o.values.length} ${o.values.length === 1 ? o.name.toLowerCase() : pluralOption(o.name)}`).join(" · ")}
          </p>
        ) : (
          product.size && <p className="text-xs text-ink-soft">{product.size}</p>
        )}
        <div className="mt-auto pt-1">
          <Price price={withOptions ? range.min : product.price} comparePrice={product.comparePrice} from={withOptions && range.min !== range.max} />
        </div>
        {withOptions && product.stock > 0 ? (
          <Link href={`/product/${product.slug}`} className="btn-primary w-full min-h-10 px-4 text-[13px]" aria-label={`Choose options for ${product.name}`}>
            Choose options
          </Link>
        ) : (
          <AddToCartButton product={product} />
        )}
      </div>
    </article>
  );
}

function pluralOption(name: string) {
  const n = name.toLowerCase();
  if (/(s|sh|ch|x)$/.test(n)) return n + "es";
  return n + "s";
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductDTO[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p._id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
          <div className="aspect-square animate-pulse bg-blush" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-blush" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-blush" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-blush" />
          </div>
        </div>
      ))}
    </div>
  );
}
