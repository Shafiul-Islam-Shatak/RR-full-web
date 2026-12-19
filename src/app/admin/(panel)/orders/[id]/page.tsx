import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { getOrderAdmin } from "@/lib/admin-data";
import { formatDate, taka } from "@/lib/format";
import { DELIVERY_AREA_LABEL, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { ProductImage } from "@/components/ui/ProductImage";
import { OrderUpdateForm } from "./OrderUpdateForm";
import { PrintButton } from "./PrintButton";

export default async function OrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const data = await getOrderAdmin(id);
  if (!data) notFound();
  const { order, previousOrders } = data;

  return (
    <div className="space-y-6">
      <div className="no-print">
        <Link href="/admin/orders" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All orders
        </Link>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">Order {order.orderNo}</h1>
          <p className="text-sm text-ink-soft">Placed {formatDate(order.createdAt, true)}</p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment.status} />
          <PrintButton />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-semibold">Items</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((i, idx) => (
                <li key={`${i.product}-${i.variantId ?? idx}`} className="flex items-center gap-4 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-blush">
                    <ProductImage src={i.image} alt={i.name} sizes="56px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{i.name}</p>
                    {i.variant && <p className="text-sm font-semibold text-rose">{i.variant}</p>}
                    <p className="text-xs text-ink-soft">{i.size ? `${i.size} · ` : ""}{taka(i.price)} × {i.qty}</p>
                  </div>
                  <span className="text-sm font-semibold">{taka(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{taka(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-ink-soft">Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>-{taka(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-soft">Delivery ({DELIVERY_AREA_LABEL[order.customer.area]})</dt><dd>{taka(order.deliveryCharge)}</dd></div>
              <div className="flex justify-between pt-1 text-base font-semibold"><dt>Total</dt><dd>{taka(order.total)}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-ink-soft">To collect on delivery</dt><dd className="font-semibold">{taka(order.payment.status === "paid" ? 0 : order.total)}</dd></div>
            </dl>
          </section>

          <section className="grid gap-6 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
            <div>
              <h2 className="font-semibold">Customer</h2>
              <p className="mt-2 text-sm font-medium">{order.customer.name}</p>
              <a href={`tel:${order.customer.phone}`} className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-sm text-rose hover:underline">
                <Phone className="h-4 w-4" aria-hidden /> {order.customer.phone}
              </a>
              {order.customer.email && <p className="text-sm text-ink-soft">{order.customer.email}</p>}
              <p className="mt-1 text-sm text-ink-soft">{order.customer.address}</p>
              <p className="text-sm text-ink-soft">{DELIVERY_AREA_LABEL[order.customer.area]}</p>
              <p className="mt-2 text-xs text-ink-soft">{previousOrders > 0 ? `${previousOrders} earlier order(s) from this number` : "First order from this number"}</p>
              {order.customer.note && <p className="mt-3 rounded-lg bg-gold-soft/60 p-3 text-sm"><b>Customer note:</b> {order.customer.note}</p>}
            </div>
            <div>
              <h2 className="font-semibold">Payment</h2>
              <p className="mt-2 text-sm">{PAYMENT_METHOD_LABEL[order.payment.method]}</p>
              {order.payment.senderNumber && <p className="text-sm text-ink-soft">Sent from: {order.payment.senderNumber}</p>}
              {order.payment.trxId && <p className="text-sm text-ink-soft">TrxID: <span className="font-mono font-semibold text-ink">{order.payment.trxId}</span></p>}
              {order.payment.status === "verifying" && (
                <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Check your {PAYMENT_METHOD_LABEL[order.payment.method]} statement for this TrxID and amount {taka(order.total)}, then set payment to Paid.</p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 no-print">
            <h2 className="font-semibold">History</h2>
            <ol className="mt-3 space-y-3">
              {[...order.history].reverse().map((h, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose" aria-hidden />
                  <div>
                    <p><b>{ORDER_STATUS_LABEL[h.status]}</b>{h.note && ` — ${h.note}`}</p>
                    <p className="text-xs text-ink-soft">{formatDate(h.at, true)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-white p-5 no-print xl:sticky xl:top-8">
          <h2 className="mb-4 font-semibold">Update order</h2>
          <OrderUpdateForm order={order} />
        </aside>
      </div>
    </div>
  );
}
