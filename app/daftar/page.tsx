import Link from "next/link";
import { Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { UmkmForm } from "@/components/UmkmForm";

export const metadata = {
  title: "Daftar UMKM Baru | Portal UMKM Manokwari Satu Pintu",
  description:
    "Pendaftaran resmi pelaku UMKM Kabupaten Manokwari kurang dari 3 menit. Dapatkan ID MKW dan pantau verifikasi secara online.",
};

export default function DaftarUmkmPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
      <div className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
          Layanan Pendaftaran Satu Pintu
        </span>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900">
          Daftar UMKM Kabupaten Manokwari
        </h1>
        <p className="text-sm md:text-base text-slate-600">
          Isi data usaha Anda sekali saja. Setelah diverifikasi petugas DKUKM, usaha Anda
          otomatis masuk basis data resmi &amp; Katalog UMKM Manokwari.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 p-3">
          <Clock className="h-4 w-4 text-cyan-700 shrink-0" />
          <span className="text-slate-700 font-medium">Proses isi form &lt; 3 menit</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 p-3">
          <ShieldCheck className="h-4 w-4 text-green-700 shrink-0" />
          <span className="text-slate-700 font-medium">Cek duplikat NIK otomatis</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 p-3">
          <CheckCircle2 className="h-4 w-4 text-cyan-700 shrink-0" />
          <span className="text-slate-700 font-medium">Langsung dapat ID MKW &amp; QR</span>
        </div>
      </div>

      <UmkmForm />

      <p className="text-center text-xs text-slate-500">
        Sudah pernah mendaftar?{" "}
        <Link href="/cek-status" className="text-cyan-700 font-semibold hover:underline">
          Cek Status Pendaftaran / NIB di sini
        </Link>
      </p>
    </div>
  );
}
