"use client";

import { changePasswordAction, saveSettingsAction } from "@/app/admin/actions";
import type { SettingsDTO } from "@/lib/types";
import { Err, FormMessage, SubmitButton, useActionForm } from "./ui";
import { ImageUploader } from "./ImageUploader";

/** One uploaded image (logo, hero, payment QR); submits its link under `name`, or nothing when removed. */
function ImageField({ name, label, initial, hint, state }: { name: "bkashQr" | "nagadQr" | "logo" | "heroImage"; label: string; initial?: string; hint: string; state: Parameters<typeof Err>[0]["state"] }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="max-w-sm">
        <ImageUploader name={name} max={1} initial={initial ? [initial] : []} hint={hint} />
      </div>
      <Err state={state} name={name} />
    </div>
  );
}

function Field({ name, label, s, state, type = "text", hint, placeholder }: { name: keyof SettingsDTO; label: string; s: SettingsDTO; state: Parameters<typeof Err>[0]["state"]; type?: string; hint?: string; placeholder?: string }) {
  return (
    <div>
      <label htmlFor={`s-${name}`} className="label">{label}</label>
      <input id={`s-${name}`} name={name} type={type} defaultValue={String(s[name] ?? "")} placeholder={placeholder} className="field" min={type === "number" ? 0 : undefined} />
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
      <Err state={state} name={name} />
    </div>
  );
}

const QR_HINT = "Screenshot of your QR from the app (Profile → QR code). Optional.";

export function SettingsForm({ settings: s }: { settings: SettingsDTO }) {
  const { state, onSubmit, pending } = useActionForm(saveSettingsAction);
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FormMessage state={state} />
      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-semibold">Store</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="storeName" label="Store name" s={s} state={state} />
          <Field name="tagline" label="Tagline (footer)" s={s} state={state} />
          <div className="sm:col-span-2">
            <Field name="announcement" label="Announcement bar" s={s} state={state} hint="Shown at the very top of every page. Leave empty to hide." />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-semibold">Logo & home page</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-3">
            <ImageField
              name="logo"
              label="Shop logo"
              initial={s.logo}
              state={state}
              hint="PNG with a transparent background works best. Shown in the shop header and footer. Leave empty for the built-in logo."
            />
            <label className="flex min-h-10 items-center gap-2.5 text-sm">
              <input type="checkbox" name="showStoreNameWithLogo" defaultChecked={s.showStoreNameWithLogo ?? true} className="h-4 w-4 accent-rose" />
              Show the shop name next to the logo
            </label>
            <p className="text-xs text-ink-soft">Turn this off if your logo already has the name in it.</p>
          </div>
          <ImageField
            name="heroImage"
            label="Home page hero image"
            initial={s.heroImage}
            state={state}
            hint="The big picture at the top of the home page. Square (1:1), at least 1000×1000 px, under 4 MB. Leave empty for the built-in picture."
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-semibold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="phone" label="Phone" s={s} state={state} placeholder="01XXXXXXXXX" />
          <Field name="whatsapp" label="WhatsApp" s={s} state={state} placeholder="01XXXXXXXXX" />
          <Field name="email" label="Email" s={s} state={state} type="email" />
          <Field name="address" label="Address" s={s} state={state} />
          <Field name="facebookUrl" label="Facebook page link" s={s} state={state} />
          <Field name="instagramUrl" label="Instagram link" s={s} state={state} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-semibold">Delivery charges (৳)</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field name="deliveryDhaka" label="Inside Dhaka" s={s} state={state} type="number" />
          <Field name="deliveryOutside" label="Outside Dhaka" s={s} state={state} type="number" />
          <Field name="freeDeliveryMin" label="Free delivery from" s={s} state={state} type="number" hint="Order subtotal for free delivery. 0 = off" />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-semibold">Payment methods</h2>
        <label className="flex min-h-10 items-center gap-2.5 text-sm">
          <input type="checkbox" name="codEnabled" defaultChecked={s.codEnabled} className="h-4 w-4 accent-rose" /> Cash on Delivery
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl bg-cream p-4">
            <label className="flex min-h-10 items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" name="bkashEnabled" defaultChecked={s.bkashEnabled} className="h-4 w-4 accent-rose" /> bKash (Send Money)
            </label>
            <Field name="bkashNumber" label="bKash personal number" s={s} state={state} placeholder="01XXXXXXXXX" />
            <ImageField name="bkashQr" label="bKash QR code" initial={s.bkashQr} state={state} hint={QR_HINT} />
          </div>
          <div className="space-y-2 rounded-xl bg-cream p-4">
            <label className="flex min-h-10 items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" name="nagadEnabled" defaultChecked={s.nagadEnabled} className="h-4 w-4 accent-rose" /> Nagad (Send Money)
            </label>
            <Field name="nagadNumber" label="Nagad personal number" s={s} state={state} placeholder="01XXXXXXXXX" />
            <ImageField name="nagadQr" label="Nagad QR code" initial={s.nagadQr} state={state} hint={QR_HINT} />
          </div>
        </div>
        <p className="text-xs text-ink-soft">bKash/Nagad only appear at checkout when turned on and a number is set. The QR code is optional and is shown at checkout next to the number.</p>
      </section>

      <SubmitButton pending={pending}>Save settings</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const { state, onSubmit, pending } = useActionForm(changePasswordAction);
  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <h2 className="font-semibold">Change password</h2>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="current" className="label">Current password</label>
          <input id="current" name="current" type="password" autoComplete="current-password" required className="field" />
          <Err state={state} name="current" />
        </div>
        <div>
          <label htmlFor="next" className="label">New password</label>
          <input id="next" name="next" type="password" autoComplete="new-password" minLength={8} required className="field" />
          <Err state={state} name="next" />
        </div>
      </div>
      <SubmitButton className="btn-dark" pending={pending}>Update password</SubmitButton>
    </form>
  );
}
