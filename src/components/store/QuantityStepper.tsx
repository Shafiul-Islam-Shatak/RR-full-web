"use client";

import { Minus, Plus } from "lucide-react";

export function QuantityStepper({ value, max, onChange, label = "Quantity", small = false }: { value: number; max: number; onChange: (n: number) => void; label?: string; small?: boolean }) {
  const size = small ? "h-9 w-9" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white" role="group" aria-label={label}>
      <button type="button" className={`${size} flex items-center justify-center rounded-full text-ink-soft hover:text-rose disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${size} flex items-center justify-center rounded-full text-ink-soft hover:text-rose disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
