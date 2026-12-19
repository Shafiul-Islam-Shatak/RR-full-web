"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { cartSubtotal, lineKey, useCart, useHydrated } from "@/lib/cart-store";
import { taka } from "@/lib/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantityStepper } from "./QuantityStepper";

export function CartDrawer() {
  const { items, drawerOpen, closeDrawer, setQty, remove } = useCart();
  const hydrated = useHydrated();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  if (!hydrated || !drawerOpen) return null;
  const subtotal = cartSubtotal(items);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button type="button" aria-label="Close cart" className="absolute inset-0 bg-ink/40" onClick={closeDrawer} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-semibold">Your cart</h2>
          <button type="button" onClick={closeDrawer} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <ShoppingBag className="h-12 w-12 text-rose/40" aria-hidden />
            <p className="text-ink-soft">Your cart is empty.</p>
            <Link href="/shop" onClick={closeDrawer} className="btn-primary">Start shopping</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((item) => (
                <li key={lineKey(item)} className="flex gap-4 py-4">
                  <Link href={`/product/${item.slug}`} onClick={closeDrawer} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-blush">
                    <ProductImage src={item.image} alt={item.name} sizes="80px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                    {(item.variant || item.size) && <p className="text-xs text-ink-soft">{item.variant ?? item.size}</p>}
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <QuantityStepper small value={item.qty} max={Math.min(20, item.stock)} onChange={(n) => setQty(lineKey(item), n)} />
                      <span className="text-sm font-semibold">{taka(item.price * item.qty)}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => remove(lineKey(item))} className="flex h-9 w-9 items-center justify-center self-start rounded-full text-ink-soft hover:bg-blush hover:text-danger" aria-label={`Remove ${item.name}${item.variant ? ` (${item.variant})` : ""}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-line bg-white px-5 py-5">
              <div className="flex items-center justify-between text-base">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-semibold">{taka(subtotal)}</span>
              </div>
              <p className="text-xs text-ink-soft">Delivery charge is added at checkout.</p>
              <Link href="/checkout" onClick={closeDrawer} className="btn-primary w-full">Checkout</Link>
              <Link href="/cart" onClick={closeDrawer} className="btn-outline w-full">View cart</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
