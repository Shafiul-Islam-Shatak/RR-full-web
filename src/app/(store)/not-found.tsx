import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-md text-ink-soft">The page you are looking for doesn&apos;t exist or the product is no longer available.</p>
      <Link href="/shop" className="btn-primary mt-8">Continue shopping</Link>
    </div>
  );
}
