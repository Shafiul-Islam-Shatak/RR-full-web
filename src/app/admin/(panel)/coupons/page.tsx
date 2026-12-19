import { listCouponsAdmin } from "@/lib/admin-data";
import { deleteCouponAction, toggleCouponAction } from "@/app/admin/actions";
import { formatDate, taka } from "@/lib/format";
import { PageHeader } from "@/components/admin/StatusBadge";
import { CouponForm } from "@/components/admin/CouponForm";
import { ConfirmButton } from "@/components/admin/ui";

export default async function CouponsPage() {
  const coupons = await listCouponsAdmin();
  return (
    <div className="space-y-6">
      <PageHeader title="Coupons" description="Discount codes customers can enter at checkout." />
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-4 font-semibold">New coupon</h2>
        <CouponForm />
      </section>
      <section className="overflow-hidden rounded-2xl border border-line bg-white">
        {coupons.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">No coupons yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-line bg-cream text-left text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Code</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Discount</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Rules</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Used</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {coupons.map((c) => {
                  const expired = c.expiresAt && new Date(c.expiresAt) < new Date();
                  return (
                    <tr key={c._id}>
                      <td className="px-4 py-3 font-mono font-semibold">{c.code}</td>
                      <td className="px-4 py-3">{c.type === "percent" ? `${c.value}%${c.maxDiscount ? ` (max ${taka(c.maxDiscount)})` : ""}` : taka(c.value)}</td>
                      <td className="px-4 py-3 text-xs text-ink-soft">
                        {c.minOrder > 0 ? `Min ${taka(c.minOrder)}` : "No minimum"}
                        {c.expiresAt && <><br />Until {formatDate(c.expiresAt)}</>}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{c.used}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${expired ? "bg-stone-200 text-stone-700" : c.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>
                          {expired ? "Expired" : c.active ? "Active" : "Paused"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <form action={toggleCouponAction}>
                            <input type="hidden" name="id" value={c._id} />
                            <button type="submit" className="btn-ghost min-h-9 px-3 text-xs">{c.active ? "Pause" : "Activate"}</button>
                          </form>
                          <form action={deleteCouponAction}>
                            <input type="hidden" name="id" value={c._id} />
                            <ConfirmButton message={`Delete coupon ${c.code}?`} className="btn min-h-9 px-3 text-xs text-danger hover:bg-danger/5">Delete</ConfirmButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
