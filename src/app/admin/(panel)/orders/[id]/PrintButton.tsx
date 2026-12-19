"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline no-print min-h-10 px-4">
      <Printer className="h-4 w-4" aria-hidden /> Print
    </button>
  );
}
