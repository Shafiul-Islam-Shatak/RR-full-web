"use client";

import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { cartSubtotal, lineKey, useCart, useHydrated } from "@/lib/cart-store";
import { taka } from "@/lib/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantityStepper } from "./QuantityStepper";

export function CartView() {
  const { items, setQty, remove } = useCart();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="mt-8 h-64 animate-pulse rounded-[var(--radius-card)] bg-blush" />;

  if (!items.length) {
    return (
      <div className="card mt-8 flex flex-col items-center gap-4 px-6 py-16 text-center">
        <ShoppingBag className="h-12 w-12 text-rose/40" aria-hidden />
        <p className="text-ink-soft">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary">Start shopping</Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="card divide-y divide-line px-4 sm:px-6">
        {items.map((item) => (
          <li key={lineKey(item)} className="flex gap-4 py-5">
            <Link href={`/product/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-blush">
              <ProductImage src={item.image} alt={item.name} sizes="96px" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Link href={`/product/${item.slug}`} className="line-clamp-2 font-medium hover:text-rose">{item.name}</Link>
              {(item.variant || item.size) && <p className="text-xs text-ink-soft">{item.variant ?? item.size}</p>}
              <p className="text-sm text-ink-soft">{taka(item.price)} each</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                <QuantityStepper small value={item.qty} max={Math.min(20, item.stock)} onChange={(n) => setQty(lineKey(item), n)} />
                <span className="font-semibold">{taka(item.price * item.qty)}</span>
              </div>
            </div>
            <button type="button" onClick={() => remove(lineKey(item))} className="flex h-10 w-10 items-center justify-center self-start rounded-full text-ink-soft hover:bg-blush hover:text-danger" aria-label={`Remove ${item.name}${item.variant ? ` (${item.variant})` : ""}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl font-semibold">Order summary</h2>
        <div className="flex justify-between text-sm"><span className="text-ink-soft">Subtotal</span><span className="font-semibold">{taka(subtotal)}</span></div>
        <p className="text-xs text-ink-soft">Delivery charge and coupons are applied at checkout.</p>
        <Link href="/checkout" className="btn-primary w-full">Proceed to checkout</Link>
        <Link href="/shop" className="btn-ghost w-full">Continue shopping</Link>
      </aside>
    </div>
  );
}
