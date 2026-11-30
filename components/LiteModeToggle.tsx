"use client";

import { Zap } from "lucide-react";
import { useLiteMode } from "@/components/Providers";
import { cn } from "@/lib/utils";

export function LiteModeToggle() {
  const { liteMode, toggleLiteMode } = useLiteMode();

  return (
    <button
      type="button"
      onClick={toggleLiteMode}
      aria-pressed={liteMode}
      title="Aktifkan Lite Mode untuk sinyal lambat (matikan gambar & animasi)"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition min-h-[40px]",
        liteMode
          ? "bg-amber-100 text-amber-900 border-amber-300"
          : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
      )}
    >
      <Zap className={cn("h-3.5 w-3.5", liteMode ? "fill-amber-600 text-amber-700" : "text-slate-600")} />
      <span>{liteMode ? "Lite: ON" : "Lite Mode"}</span>
    </button>
  );
}
