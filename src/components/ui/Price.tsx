import { discountPercent, taka } from "@/lib/format";

export function Price({ price, comparePrice, size = "md", from = false }: { price: number; comparePrice?: number; size?: "md" | "lg"; /** Show "From ৳X" (product has variants with different prices). */ from?: boolean }) {
  const off = from ? 0 : discountPercent(price, comparePrice);
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`font-semibold text-ink ${size === "lg" ? "text-3xl" : "text-base"}`}>
        {from && <span className={`font-normal text-ink-soft ${size === "lg" ? "text-lg" : "text-sm"}`}>From </span>}
        {taka(price)}
      </span>
      {off > 0 && (
        <>
          <span className={`text-ink-soft line-through ${size === "lg" ? "text-lg" : "text-sm"}`}>
            <span className="sr-only">Regular price </span>
            {taka(comparePrice!)}
          </span>
          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose">{off}% off</span>
        </>
      )}
    </div>
  );
}
