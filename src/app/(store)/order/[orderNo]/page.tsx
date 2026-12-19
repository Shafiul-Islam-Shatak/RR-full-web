import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getOrderForCustomer, getSettings } from "@/lib/data";
import { normalizeBdPhone } from "@/lib/format";
import { OrderTimeline } from "@/components/store/OrderTimeline";
import { OrderSummary } from "@/components/store/OrderSummary";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[orderNo]">) {
  const { orderNo } = await params;
  const sp = await searchParams;
  const phone = normalizeBdPhone(typeof sp.phone === "string" ? sp.phone : "");
  const isNew = sp.new === "1";
  const [order, settings] = await Promise.all([phone ? getOrderForCustomer(orderNo, phone) : null, getSettings()]);

  if (!order) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Order not found</h1>
        <p className="mt-3 text-ink-soft">Check your order number and phone number and try again.</p>
        <Link href="/track" className="btn-primary mt-8">Track an order</Link>
      </div>
    );
  }

  return (
    <div className="container-x max-w-4xl py-10 sm:py-14">
      {isNew && (
        <div className="mb-10 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-success" aria-hidden />
          <h1 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">Thank you for your order!</h1>
          <p className="font-bn mt-2 text-lg text-ink-soft">আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে</p>
          <p className="mt-3 text-ink-soft">
            We will call <b className="text-ink">{order.customer.phone}</b> shortly to confirm your order.
          </p>
        </div>
      )}
      <div className="card mb-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-ink-soft">Order number</p>
            <p className="font-display text-2xl font-semibold tracking-wide">{order.orderNo}</p>
          </div>
          {!isNew && <h1 className="sr-only">Order {order.orderNo}</h1>}
          {order.payment.status === "verifying" && (
            <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">Payment being verified</span>
          )}
        </div>
        <div className="mt-6">
          <OrderTimeline order={order} />
        </div>
      </div>
      <OrderSummary order={order} />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
        {settings.phone && <a href={`tel:${settings.phone}`} className="btn-outline">Call us: {settings.phone}</a>}
      </div>
    </div>
  );
}
