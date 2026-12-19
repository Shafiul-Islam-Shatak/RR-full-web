"use client";

import { useEffect, useRef } from "react";
import { saveCouponAction } from "@/app/admin/actions";
import { Err, FormMessage, SubmitButton, useActionForm } from "./ui";

export function CouponForm() {
  const { state, onSubmit, pending } = useActionForm(saveCouponAction);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="code" className="label">Code *</label>
          <input id="code" name="code" required className="field uppercase placeholder:normal-case" placeholder="EID20" />
          <Err state={state} name="code" />
        </div>
        <div>
          <label htmlFor="type" className="label">Type</label>
          <select id="type" name="type" className="field">
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed amount (৳)</option>
          </select>
        </div>
        <div>
          <label htmlFor="value" className="label">Value *</label>
          <input id="value" name="value" type="number" min={1} required className="field" placeholder="10" />
          <Err state={state} name="value" />
        </div>
        <div>
          <label htmlFor="minOrder" className="label">Min order (৳)</label>
          <input id="minOrder" name="minOrder" type="number" min={0} defaultValue={0} className="field" />
        </div>
        <div>
          <label htmlFor="maxDiscount" className="label">Max discount (৳)</label>
          <input id="maxDiscount" name="maxDiscount" type="number" min={0} defaultValue={0} className="field" />
          <p className="mt-1 text-xs text-ink-soft">For % coupons. 0 = no cap</p>
        </div>
        <div>
          <label htmlFor="usageLimit" className="label">Usage limit</label>
          <input id="usageLimit" name="usageLimit" type="number" min={0} defaultValue={0} className="field" />
          <p className="mt-1 text-xs text-ink-soft">0 = unlimited</p>
        </div>
        <div>
          <label htmlFor="expiresAt" className="label">Expires on</label>
          <input id="expiresAt" name="expiresAt" type="date" className="field" />
        </div>
      </div>
      <SubmitButton pending={pending}>Create coupon</SubmitButton>
    </form>
  );
}
