import { ProductGridSkeleton } from "@/components/store/ProductCard";

export default function Loading() {
  return (
    <div className="container-x py-10" role="status" aria-label="Loading">
      <div className="mb-8 h-8 w-56 animate-pulse rounded-full bg-blush" />
      <ProductGridSkeleton />
    </div>
  );
}
