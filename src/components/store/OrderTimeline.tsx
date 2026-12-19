import { Check } from "lucide-react";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

const FLOW: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

export function OrderTimeline({ order }: { order: OrderDTO }) {
  if (order.status === "cancelled" || order.status === "returned") {
    return (
      <p className="rounded-xl bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
        This order was {order.status}. Contact us if you have questions.
      </p>
    );
  }
  const current = FLOW.indexOf(order.status);
  const when = (s: OrderStatus) => order.history.findLast((h) => h.status === s)?.at;
  return (
    <ol className="grid gap-4 sm:grid-cols-5">
      {FLOW.map((s, i) => {
        const done = i <= current;
        const at = when(s);
        return (
          <li key={s} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${done ? "border-rose bg-rose text-white" : "border-line bg-white text-ink-soft"}`}>
              {done ? <Check className="h-4 w-4" aria-hidden /> : <span className="text-xs">{i + 1}</span>}
            </span>
            <div>
              <p className={`text-sm font-semibold ${done ? "text-ink" : "text-ink-soft"}`}>
                {ORDER_STATUS_LABEL[s]}
                {i === current && <span className="sr-only"> (current)</span>}
              </p>
              {done && at && <p className="text-xs text-ink-soft">{formatDate(at, true)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
