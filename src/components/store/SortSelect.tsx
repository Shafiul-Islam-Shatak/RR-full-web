"use client";

import { useRouter } from "next/navigation";

const OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Best selling" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export function SortSelect({ current, params }: { current: string; params: Record<string, string> }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-ink-soft">Sort</label>
      <select
        id="sort"
        value={current}
        onChange={(e) => {
          const next = new URLSearchParams({ ...params, sort: e.target.value });
          next.delete("page");
          router.push(`/shop?${next.toString()}`);
        }}
        className="h-11 rounded-full border border-line bg-white px-4 text-sm focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
