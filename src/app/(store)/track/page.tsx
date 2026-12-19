import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { normalizeBdPhone } from "@/lib/format";

export const metadata: Metadata = { title: "Track your order" };

async function track(formData: FormData) {
  "use server";
  const orderNo = String(formData.get("orderNo") ?? "").trim().toUpperCase();
  const phone = normalizeBdPhone(String(formData.get("phone") ?? ""));
  if (!orderNo || !phone) redirect("/track?error=1");
  redirect(`/order/${encodeURIComponent(orderNo)}?phone=${phone}`);
}

export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  const sp = await searchParams;
  return (
    <div className="container-x flex justify-center py-12 sm:py-20">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="font-display text-3xl font-semibold">Track your order</h1>
        <p className="font-bn mt-1 text-ink-soft">আপনার অর্ডারের অবস্থা জানুন</p>
        {sp.error && (
          <p role="alert" className="mt-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger">
            Enter your order number and a valid mobile number.
          </p>
        )}
        <form action={track} className="mt-6 space-y-5">
          <div>
            <label htmlFor="orderNo" className="label">Order number</label>
            <input id="orderNo" name="orderNo" required placeholder="e.g. RR261219AB12" className="field uppercase placeholder:normal-case" />
          </div>
          <div>
            <label htmlFor="phone" className="label">Mobile number used for the order</label>
            <input id="phone" name="phone" type="tel" inputMode="numeric" required placeholder="01XXXXXXXXX" className="field" />
          </div>
          <button type="submit" className="btn-primary w-full">Track order</button>
        </form>
      </div>
    </div>
  );
}
