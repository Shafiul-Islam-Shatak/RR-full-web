"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Banknote, Loader2, Lock, Smartphone } from "lucide-react";
import { cartSubtotal, lineKey, useCart, useHydrated } from "@/lib/cart-store";
import { taka } from "@/lib/format";
import { deliveryCharge } from "@/lib/pricing";
import type { DeliveryArea, PaymentMethod } from "@/lib/constants";
import Image from "next/image";
import { ProductImage } from "@/components/ui/ProductImage";

type CheckoutSettings = {
  deliveryDhaka: number;
  deliveryOutside: number;
  freeDeliveryMin: number;
  codEnabled: boolean;
  bkashEnabled: boolean;
  bkashNumber: string;
  nagadEnabled: boolean;
  nagadNumber: string;
  bkashQr: string;
  nagadQr: string;
};

type Errors = Record<string, string>;

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-danger">
      {msg}
    </p>
  );
}

export function CheckoutForm({ settings }: { settings: CheckoutSettings }) {
  const { items, clear } = useCart();
  const hydrated = useHydrated();
  const router = useRouter();

  const methods = (
    [
      { key: "cod", label: "Cash on Delivery", hint: "Pay the delivery person", icon: Banknote, on: settings.codEnabled },
      { key: "bkash", label: "bKash", hint: "Send Money, then enter TrxID", icon: Smartphone, on: settings.bkashEnabled },
      { key: "nagad", label: "Nagad", hint: "Send Money, then enter TrxID", icon: Smartphone, on: settings.nagadEnabled },
    ] as const
  ).filter((m) => m.on);

  const [area, setArea] = useState<DeliveryArea>("dhaka");
  const [method, setMethod] = useState<PaymentMethod>(methods[0]?.key ?? "cod");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  if (!hydrated) return <div className="mt-8 h-96 animate-pulse rounded-[var(--radius-card)] bg-blush" />;

  if (!items.length) {
    return (
      <div className="card mt-8 px-6 py-16 text-center">
        <p className="text-ink-soft">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary mt-6">Browse products</Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const delivery = deliveryCharge(settings, area, subtotal);
  const total = Math.max(0, subtotal - discount + delivery);
  const walletNumber = method === "bkash" ? settings.bkashNumber : method === "nagad" ? settings.nagadNumber : "";
  const walletQr = method === "bkash" ? settings.bkashQr : method === "nagad" ? settings.nagadQr : "";
  const walletName = method === "bkash" ? "bKash" : "Nagad";

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponMsg("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCoupon(null);
        setCouponMsg(data.error ?? "Invalid coupon");
      } else {
        setCoupon(data);
        setCouponMsg(`Coupon ${data.code} applied`);
      }
    } catch {
      setCouponMsg("Could not check the coupon. Try again.");
    } finally {
      setCouponLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      address: String(fd.get("address") ?? ""),
      note: String(fd.get("note") ?? ""),
      area,
      paymentMethod: method,
      trxId: String(fd.get("trxId") ?? ""),
      senderNumber: String(fd.get("senderNumber") ?? ""),
      couponCode: coupon?.code,
      website: String(fd.get("website") ?? ""),
      items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })),
    };
    setSubmitting(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        setFormError(data.error ?? "Could not place the order.");
        const first = data.fieldErrors && Object.keys(data.fieldErrors)[0];
        if (first) document.getElementById(`f-${first}`)?.focus();
        else window.scrollTo({ top: 0, behavior: "smooth" });
        setSubmitting(false);
        return;
      }
      clear();
      router.replace(`/order/${data.orderNo}?phone=${encodeURIComponent(data.phone)}&new=1`);
    } catch {
      setFormError("Network problem. Please check your internet and try again.");
      setSubmitting(false);
    }
  }

  const err = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `e-${k}` } : {});

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        {formError && (
          <div role="alert" className="rounded-2xl border border-danger/30 bg-danger/5 px-5 py-4 text-sm text-danger">
            {formError}
          </div>
        )}

        <section className="card space-y-5 p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold">Delivery details</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="f-name" className="label">Full name *</label>
              <input id="f-name" name="name" autoComplete="name" required className="field" {...err("name")} />
              <FieldError id="e-name" msg={errors.name} />
            </div>
            <div>
              <label htmlFor="f-phone" className="label">Mobile number *</label>
              <input id="f-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="01XXXXXXXXX" required className="field" {...err("phone")} />
              <FieldError id="e-phone" msg={errors.phone} />
            </div>
          </div>
          <div>
            <label htmlFor="f-address" className="label">Full address *</label>
            <textarea id="f-address" name="address" rows={3} autoComplete="street-address" placeholder="House, road, area, thana, district" required className="field" {...err("address")} />
            <FieldError id="e-address" msg={errors.address} />
          </div>
          <fieldset>
            <legend className="label">Delivery area *</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["dhaka", "Inside Dhaka", settings.deliveryDhaka],
                  ["outside", "Outside Dhaka", settings.deliveryOutside],
                ] as const
              ).map(([key, label, fee]) => (
                <label key={key} className={`flex min-h-14 items-center justify-between gap-3 rounded-xl border px-4 py-3 ${area === key ? "border-rose bg-rose-50" : "border-line bg-white"}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="area" value={key} checked={area === key} onChange={() => setArea(key)} className="h-4 w-4 accent-rose" />
                    <span className="text-sm font-medium">{label}</span>
                  </span>
                  <span className="text-sm text-ink-soft">{taka(fee)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="f-email" className="label">Email <span className="font-normal text-ink-soft">(optional)</span></label>
              <input id="f-email" name="email" type="email" autoComplete="email" className="field" {...err("email")} />
              <FieldError id="e-email" msg={errors.email} />
            </div>
            <div>
              <label htmlFor="f-note" className="label">Order note <span className="font-normal text-ink-soft">(optional)</span></label>
              <input id="f-note" name="note" placeholder="Any special instruction" className="field" />
            </div>
          </div>
          {/* Honeypot: hidden from people, bots tend to fill it */}
          <div className="hidden" aria-hidden>
            <label htmlFor="f-website">Website</label>
            <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </section>

        <section className="card space-y-5 p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold">Payment method</h2>
          <fieldset>
            <legend className="sr-only">Payment method</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {methods.map(({ key, label, hint, icon: Icon }) => (
                <label key={key} className={`flex min-h-20 cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3 ${method === key ? "border-rose bg-rose-50" : "border-line bg-white"}`}>
                  <span className="flex items-center gap-2.5">
                    <input type="radio" name="paymentMethod" value={key} checked={method === key} onChange={() => setMethod(key)} className="h-4 w-4 accent-rose" />
                    <Icon className="h-4 w-4 text-rose" aria-hidden />
                    <span className="text-sm font-semibold">{label}</span>
                  </span>
                  <span className="pl-6.5 text-xs text-ink-soft">{hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {method !== "cod" && (
            <div className="space-y-4 rounded-xl bg-gold-soft/60 p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <ol className="flex-1 list-decimal space-y-1 pl-5 text-sm text-ink">
                  <li>
                    Open your {walletName} app and choose <b>Send Money</b>
                    {walletQr && <> (or <b>Scan QR</b> and scan the code)</>}.
                  </li>
                  <li>
                    Send <b>{taka(total)}</b> to <b className="tabular-nums">{walletNumber}</b> (Personal).
                  </li>
                  <li>Enter the number you paid from <b>or</b> the Transaction ID (TrxID) below. One is enough.</li>
                </ol>
                {walletQr && (
                  <figure className="mx-auto w-44 shrink-0 text-center sm:mx-0">
                    <a href={walletQr} target="_blank" rel="noopener noreferrer" className="relative block aspect-square overflow-hidden rounded-xl border border-line bg-white" aria-label={`Open ${walletName} QR code in full size`}>
                      <Image key={walletQr} src={walletQr} alt={`${walletName} QR code for ${walletNumber}`} fill sizes="176px" className="object-contain p-1.5" unoptimized={walletQr.endsWith(".svg")} />
                    </a>
                    <figcaption className="mt-1.5 text-xs text-ink-soft">
                      Scan with {walletName}. On a phone, tap and hold to save it, then scan from your gallery.
                    </figcaption>
                  </figure>
                )}
              </div>
              <p className="text-sm font-medium text-ink">Fill in either one *</p>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
                <div>
                  <label htmlFor="f-senderNumber" className="label">Your {method === "bkash" ? "bKash" : "Nagad"} number</label>
                  <input id="f-senderNumber" name="senderNumber" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" className="field" {...err("senderNumber")} />
                  <FieldError id="e-senderNumber" msg={errors.senderNumber} />
                </div>
                {/* Sits level with the inputs (below their labels) on wide screens; a divider line on phones. */}
                <p className="flex items-center justify-center gap-3 text-sm font-semibold uppercase tracking-wide text-ink-soft sm:mt-6.5 sm:h-[50px]" aria-hidden>
                  <span className="h-px flex-1 bg-line sm:hidden" />
                  or
                  <span className="h-px flex-1 bg-line sm:hidden" />
                </p>
                <div>
                  <label htmlFor="f-trxId" className="label">Transaction ID</label>
                  <input id="f-trxId" name="trxId" autoCapitalize="characters" placeholder="e.g. 9A7B6C5D4E" className="field uppercase placeholder:normal-case" {...err("trxId")} />
                  <FieldError id="e-trxId" msg={errors.trxId} />
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      <aside className="card h-fit space-y-4 p-5 sm:p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl font-semibold">Your order</h2>
        <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {items.map((i) => (
            <li key={lineKey(i)} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-blush">
                <ProductImage src={i.image} alt={i.name} sizes="56px" />
                <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-lg bg-ink px-1 text-[11px] font-semibold text-white">{i.qty}</span>
              </div>
              <p className="flex-1 text-sm">
                <span className="line-clamp-2">{i.name}</span>
                {i.variant && <span className="block text-xs text-ink-soft">{i.variant}</span>}
              </p>
              <span className="text-sm font-medium">{taka(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="flex gap-2 border-t border-line pt-4">
          <label htmlFor="coupon" className="sr-only">Coupon code</label>
          <input
            id="coupon"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyCoupon();
              }
            }}
            placeholder="Coupon code"
            className="field min-h-11 py-2 uppercase placeholder:normal-case"
          />
          <button type="button" onClick={applyCoupon} disabled={couponLoading} className="btn-outline shrink-0 px-5">
            {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Checking" /> : "Apply"}
          </button>
        </div>
        {couponMsg && (
          <p className={`text-sm ${coupon ? "text-success" : "text-danger"}`} role="status">
            {couponMsg}
          </p>
        )}

        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{taka(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-success"><dt>Discount ({coupon?.code})</dt><dd>-{taka(discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink-soft">Delivery</dt><dd>{delivery === 0 ? "Free" : taka(delivery)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>Total</dt><dd>{taka(total)}</dd></div>
        </dl>

        <button type="submit" disabled={submitting} className="btn-primary w-full text-base">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Placing order…
            </>
          ) : (
            <>Confirm order · {taka(total)}</>
          )}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-soft">
          <Lock className="h-3.5 w-3.5" aria-hidden /> We will call you to confirm before shipping.
        </p>
      </aside>
    </form>
  );
}
