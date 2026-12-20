import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <div className="container-x py-8 sm:py-12">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Checkout</h1>
      <p className="font-bn mt-1 text-ink-soft">অর্ডার করতে নিচের তথ্যগুলো পূরণ করুন</p>
      <CheckoutForm
        settings={{
          deliveryDhaka: s.deliveryDhaka,
          deliveryOutside: s.deliveryOutside,
          freeDeliveryMin: s.freeDeliveryMin,
          codEnabled: s.codEnabled,
          bkashEnabled: s.bkashEnabled && !!s.bkashNumber,
          bkashNumber: s.bkashNumber,
          nagadEnabled: s.nagadEnabled && !!s.nagadNumber,
          nagadNumber: s.nagadNumber,
          bkashQr: s.bkashQr ?? "",
          nagadQr: s.nagadQr ?? "",
        }}
      />
    </div>
  );
}
