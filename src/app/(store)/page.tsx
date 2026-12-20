import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Banknote, RotateCcw, Truck } from "lucide-react";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { SKIN_CONCERNS } from "@/lib/constants";
import { ProductGrid } from "@/components/store/ProductCard";
import { ProductImage } from "@/components/ui/ProductImage";

function SectionHeading({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-rose">
          View all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [settings, categories, featured, latest, popular] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ featured: true, limit: 8 }),
    getProducts({ sort: "newest", limit: 8 }),
    getProducts({ sort: "popular", limit: 4 }),
  ]);

  const perks = [
    { icon: BadgeCheck, title: "100% Authentic", text: "Sourced from trusted suppliers" },
    { icon: Banknote, title: "Cash on Delivery", text: "Pay when you receive" },
    { icon: Truck, title: "Fast Delivery", text: `Dhaka ৳${settings.deliveryDhaka} · Outside ৳${settings.deliveryOutside}` },
    { icon: RotateCcw, title: "Easy Exchange", text: "If the product arrives damaged" },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-x grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
          <div className="max-w-xl">
            <p className="font-bn text-lg font-medium text-rose">রূপের রহস্য — আপনার সৌন্দর্যের যত্নে</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Reveal the secret of your natural glow
            </h1>
            <p className="mt-5 max-w-md text-base text-ink-soft sm:text-lg">
              Authentic skincare and cosmetics, chosen for Bangladeshi skin and weather. Delivered to your door, with cash on delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary px-8">
                Shop now <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/shop?sort=popular" className="btn-outline px-8">Best sellers</Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              <div><dt className="text-xs text-ink-soft">Delivery</dt><dd className="mt-1 text-sm font-semibold">All 64 districts</dd></div>
              <div><dt className="text-xs text-ink-soft">Payment</dt><dd className="mt-1 text-sm font-semibold">COD · bKash · Nagad</dd></div>
              <div><dt className="text-xs text-ink-soft">Products</dt><dd className="mt-1 text-sm font-semibold">100% original</dd></div>
            </dl>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-lg">
            <Image
              src={settings.heroImage || "/demo/hero.svg"}
              alt="Ruper Rahossho skincare collection"
              fill
              priority
              sizes="(min-width:1024px) 512px, 100vw"
              unoptimized={!settings.heroImage || settings.heroImage.endsWith(".svg")}
              className="rounded-[2.5rem] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Perks */}
      <section aria-label="Why shop with us" className="border-y border-line bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-6 lg:grid-cols-4">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-ink-soft">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-x py-14 sm:py-16">
          <SectionHeading eyebrow="Explore" title="Shop by category" href="/shop" />
          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {categories.map((c) => (
              <Link key={c._id} href={`/shop?category=${c.slug}`} className="group w-36 shrink-0 snap-start sm:w-auto">
                <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-blush">
                  <ProductImage src={c.image} alt="" sizes="(min-width:1024px) 20vw, 33vw" className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <p className="mt-3 text-center text-sm font-semibold text-ink group-hover:text-rose">{c.name}</p>
                {c.nameBn && <p className="font-bn text-center text-xs text-ink-soft">{c.nameBn}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.items.length > 0 && (
        <section className="container-x pb-14 sm:pb-16">
          <SectionHeading eyebrow="Handpicked" title="Featured favourites" href="/shop" />
          <ProductGrid products={featured.items} priorityCount={4} />
        </section>
      )}

      {/* Skin concerns */}
      <section className="bg-blush/60 py-14 sm:py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Find your match" title="Shop by skin concern" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {SKIN_CONCERNS.map((c) => (
              <Link
                key={c.key}
                href={`/shop?skin=${encodeURIComponent(c.key)}`}
                className="group flex min-h-32 flex-col justify-between rounded-[var(--radius-card)] border border-line bg-white p-5 transition-shadow hover:shadow-lift"
              >
                <p className="font-bn text-sm text-rose">{c.bn}</p>
                <p className="flex items-center justify-between font-display text-lg font-semibold text-ink">
                  {c.label}
                  <ArrowRight className="h-4 w-4 text-rose transition-transform group-hover:translate-x-1" aria-hidden />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {latest.items.length > 0 && (
        <section className="container-x py-14 sm:py-16">
          <SectionHeading eyebrow="Just in" title="New arrivals" href="/shop?sort=newest" />
          <ProductGrid products={latest.items} />
        </section>
      )}

      {/* Best sellers */}
      {popular.items.length > 0 && (
        <section className="container-x pb-14 sm:pb-16">
          <SectionHeading eyebrow="Customers love" title="Best sellers" href="/shop?sort=popular" />
          <ProductGrid products={popular.items} />
        </section>
      )}

      {/* Empty-store hint */}
      {featured.items.length + latest.items.length === 0 && (
        <section className="container-x py-16 text-center">
          <p className="text-ink-soft">No products yet. Add products from the admin panel at <code>/admin</code>.</p>
        </section>
      )}

      {/* Facebook CTA */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] bg-rose px-6 py-12 text-white sm:px-12">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" aria-hidden />
          <div className="relative max-w-2xl">
            <p className="font-bn text-lg text-white/85">প্রশ্ন আছে? আমরা সাহায্য করতে প্রস্তুত</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Not sure what suits your skin?</h2>
            <p className="mt-3 text-white/85">Message us on Facebook and we will help you choose the right products for your skin type.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {settings.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="btn bg-white px-7 text-rose hover:bg-cream">
                  Message on Facebook
                </a>
              )}
              {settings.phone && (
                <a href={`tel:${settings.phone}`} className="btn border border-white/40 px-7 text-white hover:bg-white/10">
                  Call {settings.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
