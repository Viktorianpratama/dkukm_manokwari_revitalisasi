import Link from "next/link";
import { MapPin, Clock, Phone, Mail, ExternalLink } from "lucide-react";
import { DINAS_INFO } from "@/lib/constants";
import { buildWaLink } from "@/lib/utils";

export function SiteFooter() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-cyan-900/60 border border-cyan-700/60 flex items-center justify-center shrink-0">
                <img
                  src={DINAS_INFO.logoUrl}
                  alt="Logo Kabupaten Manokwari"
                  className="h-7 w-7 object-contain"
                  data-lite-hide="false"
                />
              </div>
              <div>
                <p className="font-heading font-bold text-white text-sm">
                  DKUKM Kabupaten Manokwari
                </p>
                <p className="text-xs text-cyan-400">
                  Portal UMKM Satu Pintu
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Layanan terpadu pendaftaran UMKM, pengecekan status verifikasi &amp; NIB,
              katalog usaha binaan, serta pengaduan resmi Dinas Koperasi dan UKM
              Kabupaten Manokwari, Papua Barat.
            </p>
          </div>

          {/* Alamat & Jam Layanan */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">Kantor &amp; Jam Layanan</h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{DINAS_INFO.alamat}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  Senin – Jumat: 09:00 – 16:00 WIT
                  <br />
                  <span className="text-slate-400">(Istirahat 12:00 – 13:00 WIT)</span>
                </span>
              </li>
            </ul>
          </div>

          {/* Layanan Satu Pintu */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">Layanan Satu Pintu</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/daftar" className="hover:text-cyan-400 transition">
                  Daftar UMKM Baru
                </Link>
              </li>
              <li>
                <Link href="/cek-status" className="hover:text-cyan-400 transition">
                  Cek Status Verifikasi &amp; NIB
                </Link>
              </li>
              <li>
                <Link href="/katalog" className="hover:text-cyan-400 transition">
                  Katalog UMKM Manokwari
                </Link>
              </li>
              <li>
                <Link href="/pengaduan" className="hover:text-cyan-400 transition">
                  Pengaduan Satu Pintu
                </Link>
              </li>
              <li>
                <Link href="/profil" className="hover:text-cyan-400 transition">
                  Profil Dinas, Visi Misi &amp; Data Koperasi
                </Link>
              </li>
              <li>
                <Link href="/akun" className="hover:text-cyan-400 transition">
                  Akun Pelaku UMKM
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak Resmi */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">Kontak Resmi</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-cyan-400 shrink-0" />
                <a
                  href={buildWaLink(
                    DINAS_INFO.teleponWa,
                    "Halo Admin DKUKM Manokwari, saya ingin bertanya tentang layanan UMKM."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400"
                >
                  WhatsApp: {DINAS_INFO.teleponWa}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-cyan-400 shrink-0" />
                <a
                  href={`mailto:${DINAS_INFO.email}`}
                  className="hover:text-cyan-400 break-all"
                >
                  {DINAS_INFO.email}
                </a>
              </li>
              <li className="pt-1 flex items-center gap-3">
                <a
                  href={DINAS_INFO.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-400"
                >
                  Instagram <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={DINAS_INFO.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-400"
                >
                  YouTube <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Dinas Koperasi dan UKM Kabupaten Manokwari.
            Semua hak dilindungi.
          </p>
          <p className="text-slate-500">
             Kelompok 1 - Revitalisasi Portal Satu Pintu — Dari 0 Data Menjadi Terverifikasi
          </p>
        </div>
      </div>
    </footer>
  );
}
