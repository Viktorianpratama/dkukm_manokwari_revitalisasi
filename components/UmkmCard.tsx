import Link from "next/link";
import { MapPin, Store, BadgeCheck } from "lucide-react";
import type { Umkm } from "@/lib/types";
import { STATUS_UMKM_META } from "@/lib/constants";

const CATEGORY_GRADIENT: Record<string, string> = {
  Kuliner: "from-cyan-700 to-teal-600",
  Kerajinan: "from-amber-600 to-orange-600",
  Perikanan: "from-sky-700 to-cyan-600",
  Pertanian: "from-green-700 to-emerald-600",
  Jasa: "from-slate-700 to-cyan-800",
  Lainnya: "from-cyan-800 to-green-700",
};

export function UmkmCard({ umkm }: { umkm: Umkm }) {
  const statusMeta = STATUS_UMKM_META[umkm.status] || STATUS_UMKM_META.TERVERIFIKASI;
  const gradient = CATEGORY_GRADIENT[umkm.jenis_usaha] || CATEGORY_GRADIENT.Lainnya;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
      {/* 16:9 Visual Banner - automatically hidden when Lite Mode is ON */}
      <div
        data-lite-hide="true"
        className={`aspect-video w-full relative overflow-hidden ${
          umkm.foto_usaha_url
            ? "bg-slate-900"
            : `bg-gradient-to-br ${gradient}`
        }`}
      >
        {umkm.foto_usaha_url && (
          <img
            src={umkm.foto_usaha_url}
            alt={`Foto ${umkm.nama_usaha}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className={`relative h-full w-full p-4 flex flex-col justify-between text-white ${
            umkm.foto_usaha_url
              ? "bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-slate-950/40"
              : ""
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 backdrop-blur-sm">
              {umkm.jenis_usaha}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-900/45">
              {umkm.kode_umkm}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-white/90 shrink-0" />
            <p className="text-xs font-medium text-white/95 truncate">
              {umkm.distrik}, Kab. Manokwari
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[16px] md:text-[18px] font-semibold text-slate-900 leading-snug line-clamp-2">
              {umkm.nama_usaha}
            </h3>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 ${statusMeta.badgeClass}`}
            >
              <BadgeCheck className="h-3 w-3" />
              {statusMeta.label}
            </span>
          </div>

          <p className="text-xs md:text-sm text-slate-500 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-cyan-700 shrink-0" />
            <span>
              {umkm.jenis_usaha} • {umkm.distrik}
            </span>
          </p>

          {umkm.deskripsi && (
            <p className="text-xs md:text-sm text-slate-600 line-clamp-2">
              {umkm.deskripsi}
            </p>
          )}
        </div>

        <Link
          href={`/katalog/${encodeURIComponent(umkm.kode_umkm)}`}
          className="mt-2 w-full inline-flex items-center justify-center bg-cyan-700 hover:bg-cyan-800 text-white py-2.5 rounded-xl text-sm font-semibold min-h-[44px] transition"
        >
          Lihat Detail
        </Link>
      </div>
    </div>
  );
}
