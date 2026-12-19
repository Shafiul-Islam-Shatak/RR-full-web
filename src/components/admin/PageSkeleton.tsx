// Loading placeholders for admin pages. Each admin route has its own loading.tsx
// so navigating between admin pages shows this instantly instead of blocking.
// Must stay deterministic (no Date.now / Math.random) — it is part of the static shell.

const bar = "animate-pulse rounded-full bg-blush";
const card = "animate-pulse rounded-2xl bg-white";

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <div className={`h-8 w-48 ${bar}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`h-28 ${card}`} />
        ))}
      </div>
      <div className={`h-80 ${card}`} />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className={`h-8 w-40 ${bar}`} />
          <div className={`h-4 w-24 ${bar}`} />
        </div>
        <div className={`h-11 w-36 ${bar}`} />
      </div>
      <div className={`h-11 max-w-sm ${bar}`} />
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="h-12 w-12 shrink-0 animate-pulse rounded-lg bg-blush" />
            <div className={`h-4 flex-1 ${bar}`} />
            <div className={`hidden h-4 w-20 sm:block ${bar}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="max-w-4xl space-y-4" role="status" aria-label="Loading">
      <div className={`h-4 w-24 ${bar}`} />
      <div className={`h-8 w-56 ${bar}`} />
      <div className={`h-64 ${card}`} />
      <div className={`h-48 ${card}`} />
    </div>
  );
}
