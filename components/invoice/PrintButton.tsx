"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold h-9 px-4 rounded-md shadow-sm transition-all cursor-pointer"
    >
      <Printer className="size-4" />
      Print / Save PDF
    </button>
  );
}
