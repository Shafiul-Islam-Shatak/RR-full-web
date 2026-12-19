import Link from "next/link";
import { Search } from "lucide-react";
import { listOrders } from "@/lib/admin-data";
import { formatDate, taka } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { OrderStatusBadge, PageHeader, PaymentStatusBadge } from "@/components/admin/StatusBadge";

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Number(sp.page) || 1;
  const data = await listOrders({ status, q, page });

  const tabs = [{ key: "", label: "All" }, ...ORDER_STATUSES.map((s) => ({ key: s, label: ORDER_STATUS_LABEL[s] })), { key: "verifying", label: "Verify payment" }];
  const link = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ ...(status && { status }), ...(q && { q }), ...patch });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    return `/admin/orders${p.size ? `?${p}` : ""}`;
  };

  return (
    <div>
      <PageHeader title="Orders" description={`${data.total} order${data.total === 1 ? "" : "s"}`} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={link({ status: t.key, page: "" })}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium ${status === t.key ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <form className="relative lg:w-72" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <label htmlFor="q" className="sr-only">Search orders</label>
          <input id="q" name="q" defaultValue={q} placeholder="Order no, phone or name" className="field py-2.5 pl-10" />
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {data.items.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-line bg-cream text-left text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Order</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Items</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Total</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Payment</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((o) => (
                  <tr key={o._id} className="hover:bg-cream">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o._id}`} className="font-semibold text-rose hover:underline">{o.orderNo}</Link>
                      <p className="text-xs text-ink-soft">{formatDate(o.createdAt, true)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.customer.name}</p>
                      <a href={`tel:${o.customer.phone}`} className="text-xs text-ink-soft hover:text-rose">{o.customer.phone}</a>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{taka(o.total)}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs">{PAYMENT_METHOD_LABEL[o.payment.method]}</p>
                      <PaymentStatusBadge status={o.payment.status} />
                    </td>
                    <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data.pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pagination">
          {data.page > 1 && <Link href={link({ page: String(data.page - 1) })} className="btn-outline">Previous</Link>}
          <span className="text-sm text-ink-soft">Page {data.page} of {data.pages}</span>
          {data.page < data.pages && <Link href={link({ page: String(data.page + 1) })} className="btn-outline">Next</Link>}
        </nav>
      )}
    </div>
  );
}
