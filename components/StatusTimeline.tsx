import { Check, Clock, AlertCircle, XCircle } from "lucide-react";
import type { StatusUmkm } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface StatusTimelineProps {
  status: StatusUmkm;
  alasan?: string;
}

export function StatusTimeline({ status, alasan }: StatusTimelineProps) {
  const isVerified = status === "TERVERIFIKASI";
  const isNeedsFix = status === "BUTUH_PERBAIKAN";
  const isRejected = status === "DITOLAK";

  const steps = [
    {
      title: "Diterima Sistem",
      desc: "Formulir pendaftaran masuk ke antrean DKUKM Manokwari.",
      state: "done" as const,
    },
    {
      title: "Sedang Diverifikasi",
      desc: "Petugas memeriksa kelengkapan identitas, NIK, dan lokasi usaha.",
      state:
        status === "MENUNGGU_VERIFIKASI"
          ? ("current" as const)
          : ("done" as const),
    },
    {
      title: isVerified
        ? "Terverifikasi Resmi"
        : isNeedsFix
        ? "Butuh Perbaikan Data"
        : isRejected
        ? "Ditolak"
        : "Hasil Verifikasi",
      desc: isVerified
        ? "Usaha resmi terdata dan tampil di Katalog UMKM Manokwari."
        : isNeedsFix
        ? "Silakan perbaiki data sesuai catatan petugas di bawah."
        : isRejected
        ? "Pengajuan ditolak. Cek catatan petugas atau hubungi admin."
        : "Menunggu keputusan verifikasi oleh Admin DKUKM.",
      state: isVerified
        ? ("done" as const)
        : isNeedsFix
        ? ("warning" as const)
        : isRejected
        ? ("danger" as const)
        : ("pending" as const),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="relative pl-8 space-y-6">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          const lineDone =
            idx === 0 || (idx === 1 && status !== "MENUNGGU_VERIFIKASI");

          return (
            <div key={step.title} className="relative">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-5 top-7 w-0.5 h-[calc(100%+12px)]",
                    lineDone ? "bg-cyan-600" : "bg-slate-200"
                  )}
                />
              )}

              <span
                className={cn(
                  "absolute -left-8 top-0.5 h-6 w-6 rounded-full flex items-center justify-center border",
                  step.state === "done" &&
                    "bg-green-100 border-green-500 text-green-700",
                  step.state === "current" &&
                    "bg-cyan-100 border-cyan-600 text-cyan-800",
                  step.state === "warning" &&
                    "bg-red-100 border-red-500 text-red-700",
                  step.state === "danger" &&
                    "bg-slate-200 border-slate-500 text-slate-700",
                  step.state === "pending" &&
                    "bg-slate-100 border-slate-300 text-slate-400"
                )}
              >
                {step.state === "done" && <Check className="h-3.5 w-3.5" />}
                {step.state === "current" && <Clock className="h-3.5 w-3.5" />}
                {step.state === "warning" && <AlertCircle className="h-3.5 w-3.5" />}
                {step.state === "danger" && <XCircle className="h-3.5 w-3.5" />}
                {step.state === "pending" && (
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                )}
              </span>

              <div>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    step.state === "pending" ? "text-slate-400" : "text-slate-900"
                  )}
                >
                  {step.title}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {(isNeedsFix || isRejected) && alasan && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <p className="font-semibold text-red-800">Catatan dari Admin DKUKM:</p>
          <p className="mt-1">{alasan}</p>
        </div>
      )}
    </div>
  );
}
