"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image?: string;
  size?: string;
  variantId?: string;
  variant?: string; // e.g. "M / Blue"
  price: number;
  stock: number;
  qty: number;
};

/** One cart line per product + variant. Older saved carts (no variantId) keep working. */
export const lineKey = (i: Pick<CartItem, "productId" | "variantId">) => (i.variantId ? `${i.productId}:${i.variantId}` : i.productId);

type CartState = {
  items: CartItem[];
  drawerOpen: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const MAX_QTY = 20;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      drawerOpen: false,
      add: (item, qty = 1) =>
        set((s) => {
          const key = lineKey(item);
          const existing = s.items.find((i) => lineKey(i) === key);
          const limit = Math.min(MAX_QTY, item.stock);
          if (existing) {
            return {
              items: s.items.map((i) =>
                lineKey(i) === key ? { ...i, ...item, qty: Math.min(limit, i.qty + qty) } : i
              ),
            };
          }
          return { items: [...s.items, { ...item, qty: Math.min(limit, qty) }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          items: s.items.map((i) =>
            lineKey(i) === key ? { ...i, qty: Math.max(1, Math.min(qty, i.stock, MAX_QTY)) } : i
          ),
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => lineKey(i) !== key) })),
      clear: () => set({ items: [] }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
    }),
    { name: "rr-cart", partialize: (s) => ({ items: s.items }) }
  )
);

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

/** True after the first client render, so persisted cart data doesn't cause hydration mismatches. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
