"use client";

import { updateOrderAction } from "@/app/admin/actions";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_STATUSES, PAYMENT_STATUS_LABEL } from "@/lib/constants";
import type { OrderDTO } from "@/lib/types";
import { FormMessage, SubmitButton, useActionForm } from "@/components/admin/ui";

export function OrderUpdateForm({ order }: { order: OrderDTO }) {
  const { state, onSubmit, pending } = useActionForm(updateOrderAction);
  return (
    <form onSubmit={onSubmit} className="space-y-4" key={order.updatedAt}>
      <input type="hidden" name="id" value={order._id} />
      <FormMessage state={state} />
      <div>
        <label htmlFor="status" className="label">Order status</label>
        <select id="status" name="status" defaultValue={order.status} className="field">
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-ink-soft">Cancelled or Returned puts the items back in stock.</p>
      </div>
      <div>
        <label htmlFor="paymentStatus" className="label">Payment status</label>
        <select id="paymentStatus" name="paymentStatus" defaultValue={order.payment.status} className="field">
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{PAYMENT_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="note" className="label">Note for history <span className="font-normal text-ink-soft">(optional)</span></label>
        <input id="note" name="note" placeholder="e.g. Sent with Steadfast, CN 12345" className="field" />
      </div>
      <div>
        <label htmlFor="adminNote" className="label">Internal note</label>
        <textarea id="adminNote" name="adminNote" rows={3} defaultValue={order.adminNote ?? ""} className="field" placeholder="Only visible to admins" />
      </div>
      <SubmitButton className="btn-primary w-full" pending={pending}>Save changes</SubmitButton>
    </form>
  );
}
