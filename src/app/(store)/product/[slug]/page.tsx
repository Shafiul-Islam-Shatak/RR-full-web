import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Banknote, Truck } from "lucide-react";
import { getProductBySlug, getRelatedProducts, getSettings } from "@/lib/data";
import { ProductGallery } from "@/components/store/ProductGallery";
import { ProductPrice, ProductPurchase } from "@/components/store/ProductPurchase";
import { hasVariants, priceRange } from "@/lib/variants";
import { ProductGrid } from "@/components/store/ProductCard";
import { ProductVideo } from "@/components/store/ProductVideo";
import { youtubeId } from "@/lib/youtube";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription || `Buy ${product.name} online in Bangladesh. Cash on delivery.`,
    openGraph: { images: product.images[0] && !product.images[0].endsWith(".svg") ? [product.images[0]] : undefined },
  };
}

function Section({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <details className="group border-b border-line py-5" open={title === "Description"}>
      <summary className="flex min-h-11 list-none items-center justify-between font-display text-lg font-semibold">
        {title}
        <span className="text-2xl font-light text-rose transition-transform group-open:rotate-45" aria-hidden>+</span>
      </summary>
      <div className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{body}</div>
    </details>
  );
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, settings] = await Promise.all([getRelatedProducts(product), getSettings()]);
  const videoId = youtubeId(product.videoUrl);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.shortDescription || product.description,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    sku: product.sku,
    offers: hasVariants(product)
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "BDT",
          lowPrice: priceRange(product).min,
          highPrice: priceRange(product).max,
          offerCount: product.variants.length,
          availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        }
      : {
          "@type": "Offer",
          priceCurrency: "BDT",
          price: product.price,
          availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        },
  };

  return (
    <div className="container-x py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <Link href="/" className="hover:text-rose">Home</Link> <span aria-hidden>/</span>{" "}
        <Link href="/shop" className="hover:text-rose">Shop</Link>
        {product.category && (
          <>
            {" "}<span aria-hidden>/</span>{" "}
            <Link href={`/shop?category=${product.category.slug}`} className="hover:text-rose">{product.category.name}</Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        {/* Photos stay in view while the details column scrolls, until "You may also like" (end of this grid).
            The width cap keeps the square photo + thumbnails within the window height (header 104px + thumbs ~120px). */}
        <div className="pin:sticky pin:top-26 pin:self-start pin:mx-auto pin:w-full pin:max-w-[calc(100vh-14rem)]">
          <ProductGallery images={product.images} name={product.name} productId={product._id} />
        </div>

        <div>
          {product.brand && <p className="eyebrow">{product.brand}</p>}
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">{product.name}</h1>
          {product.nameBn && <p className="font-bn mt-1 text-lg text-ink-soft">{product.nameBn}</p>}
          <div className="mt-2 flex flex-wrap gap-x-4 text-sm text-ink-soft">
            {product.size && <span>Size: {product.size}</span>}
            {product.sku && <span>SKU: {product.sku}</span>}
          </div>
          <div className="mt-5">
            <ProductPrice product={product} />
          </div>
          {product.shortDescription && <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">{product.shortDescription}</p>}
          {product.skinTypes.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">Suits:</span>
              {product.skinTypes.map((s) => (
                <Link key={s} href={`/shop?skin=${encodeURIComponent(s)}`} className="rounded-full bg-blush px-3 py-1 text-xs font-medium text-ink hover:text-rose">
                  {s}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-7">
            {product.stock > 0 ? (
              <ProductPurchase product={product} />
            ) : (
              <div className="rounded-2xl border border-line bg-white p-5">
                <p className="font-semibold">Currently out of stock</p>
                <p className="mt-1 text-sm text-ink-soft">Message us on Facebook to know when it is back.</p>
                {settings.facebookUrl && (
                  <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4">Message us</a>
                )}
              </div>
            )}
          </div>

          <ul className="mt-7 grid gap-3 rounded-2xl border border-line bg-white p-5 text-sm">
            <li className="flex items-start gap-3"><Truck className="mt-0.5 h-5 w-5 shrink-0 text-rose" aria-hidden /><span>Delivery inside Dhaka <b>৳{settings.deliveryDhaka}</b> (1–2 days), outside Dhaka <b>৳{settings.deliveryOutside}</b> (2–4 days)</span></li>
            <li className="flex items-start gap-3"><Banknote className="mt-0.5 h-5 w-5 shrink-0 text-rose" aria-hidden /><span>Cash on delivery available. bKash & Nagad accepted.</span></li>
            <li className="flex items-start gap-3"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-rose" aria-hidden /><span>100% authentic product guaranteed</span></li>
          </ul>

          <div className="mt-6">
            <Section title="Description" body={product.description} />
            <Section title="How to use" body={product.howToUse} />
            <Section title="Ingredients" body={product.ingredients} />
          </div>

          {videoId && (
            <section className="mt-8" aria-labelledby="product-video-heading">
              <h2 id="product-video-heading" className="mb-3 font-display text-lg font-semibold">Watch the video</h2>
              <ProductVideo id={videoId} title={product.name} />
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-semibold sm:text-3xl">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
