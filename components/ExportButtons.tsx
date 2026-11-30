"use client";

import { FileSpreadsheet, FileDown } from "lucide-react";
import type { Umkm } from "@/lib/types";
import { exportUmkmToCsv, exportUmkmToExcel } from "@/lib/export";
import { Button } from "@/components/ui/button";

export function ExportButtons({
  rows,
  disabled,
}: {
  rows: Umkm[];
  disabled?: boolean;
}) {
  const isDisabled = disabled || rows.length === 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={isDisabled}
        onClick={() => exportUmkmToExcel(rows)}
      >
        <FileSpreadsheet className="h-4 w-4" />
        Export Excel ({rows.length})
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isDisabled}
        onClick={() => exportUmkmToCsv(rows)}
      >
        <FileDown className="h-4 w-4" />
        Export CSV
      </Button>
    </div>
  );
}
