import type { Metadata } from "next";
import { CartView } from "@/components/store/CartView";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-x py-8 sm:py-12">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Your cart</h1>
      <CartView />
    </div>
  );
}
