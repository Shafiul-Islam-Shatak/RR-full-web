import { DELIVERY_AREA_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/constants";
import { taka } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

export function OrderSummary({ order }: { order: OrderDTO }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="card p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">Items</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {order.items.map((i, idx) => (
            <li key={`${i.product}-${i.variantId ?? idx}`} className="flex justify-between gap-4">
              <span>
                {i.name} <span className="text-ink-soft">× {i.qty}</span>
                {i.variant && <span className="block text-xs text-ink-soft">{i.variant}</span>}
              </span>
              <span className="shrink-0 font-medium">{taka(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{taka(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount</dt><dd>-{taka(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink-soft">Delivery</dt><dd>{taka(order.deliveryCharge)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>Total</dt><dd>{taka(order.total)}</dd></div>
        </dl>
      </div>
      <div className="card space-y-4 p-5 text-sm sm:p-6">
        <div>
          <h2 className="font-display text-lg font-semibold">Delivery to</h2>
          <p className="mt-2 font-medium">{order.customer.name}</p>
          <p className="text-ink-soft">{order.customer.phone}</p>
          <p className="text-ink-soft">{order.customer.address}</p>
          <p className="text-ink-soft">{DELIVERY_AREA_LABEL[order.customer.area]}</p>
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold">Payment</h2>
          <p className="mt-2">{PAYMENT_METHOD_LABEL[order.payment.method]} · <span className="text-ink-soft">{PAYMENT_STATUS_LABEL[order.payment.status]}</span></p>
          {order.payment.trxId && <p className="text-ink-soft">TrxID: {order.payment.trxId}</p>}
        </div>
      </div>
    </div>
  );
}
