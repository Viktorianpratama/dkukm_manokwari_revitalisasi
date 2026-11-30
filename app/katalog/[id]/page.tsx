import Link from "next/link";
import { ArrowLeft, BadgeCheck, MapPin, MessageCircle, Store, User } from "lucide-react";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { serializeUmkmPublic } from "@/lib/firestore-helpers";
import { buildWaLink, formatTanggalSingkat } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function KatalogDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = decodeURIComponent(params.id).toUpperCase();

  if (!isFirebaseAdminConfigured) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-sm text-slate-600">
          Layanan data usaha sedang dalam sinkronisasi. Silakan coba kembali beberapa saat lagi.
        </p>
        <Link href="/katalog">
          <Button variant="outline">Kembali ke Katalog</Button>
        </Link>
      </div>
    );
  }

  const snap = await getAdminDb().collection("umkm").doc(id).get();
  const data = snap.exists ? snap.data() : null;

  if (!data || data.status !== "TERVERIFIKASI") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          UMKM Tidak Tersedia di Katalog
        </h1>
        <p className="text-sm text-slate-600">
          Data usaha tidak ditemukan atau masih menunggu proses verifikasi Admin DKUKM.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/katalog">
            <Button variant="outline">Kembali ke Katalog</Button>
          </Link>
          <Link href={`/cek-status?q=${encodeURIComponent(id)}`}>
            <Button>Cek Status ID Ini</Button>
          </Link>
        </div>
      </div>
    );
  }

  const umkm = serializeUmkmPublic(snap.id, data);

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
      <Link
        href="/katalog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-cyan-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog UMKM
      </Link>

      <Card className="overflow-hidden shadow-md">
        <div
          data-lite-hide="true"
          className="bg-gradient-to-br from-cyan-700 via-cyan-800 to-green-700 p-6 md:p-8 text-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-white/20 backdrop-blur-sm">
              {umkm.kode_umkm}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
              <BadgeCheck className="h-4 w-4" />
              Terverifikasi DKUKM Manokwari
            </span>
          </div>
          <h1 className="font-heading text-2xl md:text-4xl font-extrabold mt-4">
            {umkm.nama_usaha}
          </h1>
          <p className="text-cyan-100 text-sm md:text-base mt-1">
            {umkm.jenis_usaha} • Distrik {umkm.distrik}, Kabupaten Manokwari
          </p>
        </div>

        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-lg">Profil &amp; Informasi Usaha</CardTitle>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {umkm.foto_usaha_url && (
            <div
              data-lite-hide="true"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 aspect-video max-h-[380px] w-full"
            >
              <img
                src={umkm.foto_usaha_url}
                alt={`Foto usaha ${umkm.nama_usaha}`}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {umkm.deskripsi && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                Deskripsi Produk &amp; Layanan
              </p>
              <p className="text-sm md:text-base text-slate-800 leading-relaxed">
                {umkm.deskripsi}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-slate-200 p-4 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-cyan-700" /> Pemilik Usaha
              </p>
              <p className="font-semibold text-slate-900">{umkm.nama_pemilik}</p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5 text-cyan-700" /> Sektor / NIB
              </p>
              <p className="font-semibold text-slate-900">
                {umkm.jenis_usaha} •{" "}
                <span className="font-mono">
                  {umkm.nib ? `NIB ${umkm.nib}` : "Dalam Proses NIB"}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-1 sm:col-span-2">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-cyan-700" /> Alamat Lokasi Usaha
              </p>
              <p className="font-medium text-slate-900">
                {umkm.alamat}, Distrik {umkm.distrik}, Kabupaten Manokwari, Papua Barat
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Terdaftar resmi sejak {formatTanggalSingkat(umkm.created_at)}
            </p>
            <a
              href={buildWaLink(
                umkm.no_hp,
                `Halo ${umkm.nama_pemilik} (${umkm.nama_usaha}), saya melihat usaha Anda di Portal UMKM Manokwari Satu Pintu.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="secondary" size="lg" className="w-full">
                <MessageCircle className="h-4 w-4" />
                Hubungi Pemilik via WhatsApp
              </Button>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
