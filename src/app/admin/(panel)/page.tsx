import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock, Wallet } from "lucide-react";
import { getDashboard } from "@/lib/admin-data";
import { formatDate, taka } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/constants";
import { OrderStatusBadge, PageHeader } from "@/components/admin/StatusBadge";

export default async function DashboardPage() {
  const d = await getDashboard();
  const maxDay = Math.max(1, ...d.days.map((x) => x.count));
  const needsAction = d.counts.pending + d.verifying;

  const stats = [
    { label: "Today's orders", value: String(d.today.count), sub: taka(d.today.sales) + " sales" },
    { label: "Last 30 days", value: taka(d.month.sales), sub: `${d.month.count} orders` },
    { label: "Pending confirmation", value: String(d.counts.pending), sub: "Call to confirm", href: "/admin/orders?status=pending" },
    { label: "Ready to ship", value: String(d.counts.confirmed + d.counts.processing), sub: "Confirmed + packing", href: "/admin/orders?status=confirmed" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Sales exclude cancelled and returned orders." />

      {needsAction > 0 && (
        <div className="flex flex-wrap gap-3">
          {d.counts.pending > 0 && (
            <Link href="/admin/orders?status=pending" className="flex min-h-11 items-center gap-2 rounded-xl bg-amber-50 px-4 text-sm font-medium text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100">
              <Clock className="h-4 w-4" aria-hidden /> {d.counts.pending} order{d.counts.pending > 1 ? "s" : ""} waiting for confirmation
            </Link>
          )}
          {d.verifying > 0 && (
            <Link href="/admin/orders?status=verifying" className="flex min-h-11 items-center gap-2 rounded-xl bg-amber-50 px-4 text-sm font-medium text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100">
              <Wallet className="h-4 w-4" aria-hidden /> {d.verifying} bKash/Nagad payment{d.verifying > 1 ? "s" : ""} to verify
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <>
              <p className="text-sm text-ink-soft">{s.label}</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">{s.value}</p>
              <p className="mt-1 text-xs text-ink-soft">{s.sub}</p>
            </>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="rounded-2xl border border-line bg-white p-5 hover:border-rose">{body}</Link>
          ) : (
            <div key={s.label} className="rounded-2xl border border-line bg-white p-5">{body}</div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-semibold">Orders, last 14 days</h2>
          <div className="mt-5 flex h-48 items-end gap-1.5" role="img" aria-label={`Daily orders: ${d.days.map((x) => `${x.date} ${x.count}`).join(", ")}`}>
            {d.days.map((day) => (
              <div key={day.date} className="group relative flex h-full flex-1 flex-col justify-end">
                <div className="rounded-t-md bg-rose/80 transition-colors group-hover:bg-rose" style={{ height: `${Math.max(2, (day.count / maxDay) * 100)}%` }} />
                <span className="pointer-events-none absolute -top-12 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-xs text-white group-hover:block">
                  {day.count} orders · {taka(day.sales)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-ink-soft">
            <span>{formatDate(d.days[0].date)}</span>
            <span>Today</span>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-semibold">Orders by status</h2>
          <ul className="mt-4 space-y-2">
            {ORDER_STATUSES.map((s) => (
              <li key={s}>
                <Link href={`/admin/orders?status=${s}`} className="flex min-h-10 items-center justify-between rounded-lg px-2 text-sm hover:bg-blush">
                  <span>{ORDER_STATUS_LABEL[s]}</span>
                  <span className="font-semibold tabular-nums">{d.counts[s]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between p-5 pb-3">
            <h2 className="font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-sm font-medium text-rose">All orders <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          {d.recent.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-ink-soft">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {d.recent.map((o) => (
                <li key={o._id}>
                  <Link href={`/admin/orders/${o._id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-cream">
                    <div>
                      <p className="text-sm font-semibold">{o.orderNo} · {o.customer.name}</p>
                      <p className="text-xs text-ink-soft">{formatDate(o.createdAt, true)} · {o.customer.phone}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{taka(o.total)}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-warning" aria-hidden /> Low stock</h2>
          {d.lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">All products have more than 5 in stock.</p>
          ) : (
            <ul className="mt-3 space-y-1">
              {d.lowStock.map((p) => (
                <li key={p._id}>
                  <Link href={`/admin/products/${p._id}`} className="flex min-h-10 items-center justify-between gap-3 rounded-lg px-2 text-sm hover:bg-blush">
                    <span className="line-clamp-1">{p.name}</span>
                    <span className={`shrink-0 font-semibold ${p.stock === 0 ? "text-danger" : "text-warning"}`}>{p.stock === 0 ? "Out" : `${p.stock} left`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
