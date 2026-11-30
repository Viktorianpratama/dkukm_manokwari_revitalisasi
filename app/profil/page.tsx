import Link from "next/link";
import { Building2, Target, Users, ClipboardList, BookOpen, MapPin, Clock, Phone } from "lucide-react";
import { DINAS_INFO } from "@/lib/constants";
import { getPublicKoperasi } from "@/lib/firestore-helpers";
import { buildWaLink } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil Dinas & Data Koperasi | Portal UMKM Manokwari Satu Pintu",
};

export default async function ProfilDinasPage() {
  const koperasiList = await getPublicKoperasi();

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-10">
      <div className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
          Profil Resmi Perangkat Daerah
        </span>
        <h1 className="font-heading text-2xl md:text-4xl font-extrabold text-slate-900">
          {DINAS_INFO.nama}
        </h1>
        <p className="text-sm md:text-base text-slate-600 max-w-3xl">
          Mewujudkan koperasi yang sehat dan pelaku UMKM Kabupaten Manokwari yang berdaya
          saing melalui layanan digital terpadu satu pintu.
        </p>
      </div>

      {/* Visi Misi & Struktur */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-cyan-700" />
              Visi &amp; Misi Pelayanan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">Visi:</p>
            <p>
              Terwujudnya Koperasi dan Usaha Mikro, Kecil, dan Menengah Kabupaten
              Manokwari yang mandiri, modern, transparan, dan berdaya saing.
            </p>
            <p className="font-semibold text-slate-900 pt-2">Misi:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Menyelenggarakan pendataan koperasi &amp; UMKM yang akurat berbasis digital.</li>
              <li>Mempercepat fasilitasi legalitas usaha (NIB OSS-RBA) dan sertifikasi produk.</li>
              <li>Meningkatkan kapasitas SDM pelaku UMKM melalui pelatihan &amp; akses pasar katalog.</li>
              <li>Menyediakan kanal pengaduan satu pintu yang responsif dan akuntabel.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-cyan-700" />
              Struktur &amp; Program Kerja Utama
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
              <p className="font-semibold text-slate-900">Bidang Kelembagaan &amp; Koperasi</p>
              <p className="text-xs text-slate-600">
                Pembinaan, pengawasan, dan pemutakhiran data koperasi aktif di 9 distrik.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
              <p className="font-semibold text-slate-900">Bidang Pemberdayaan Usaha Mikro &amp; Kecil</p>
              <p className="text-xs text-slate-600">
                Verifikasi pelaku UMKM, pendampingan NIB, kurasi katalog produk unggulan Papua Barat.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
              <p className="font-semibold text-slate-900">Sekretariat &amp; Layanan Pengaduan</p>
              <p className="text-xs text-slate-600">
                Koordinasi layanan informasi publik, klinik konsultasi, dan tata kelola portal.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* E-Book / Panduan Layanan (dari website lama) */}
      <Card className="border-cyan-200 bg-cyan-50/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-cyan-700" />
            Panduan Layanan &amp; E-Book UMKM / Koperasi
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <p className="font-semibold text-slate-900">Panduan Daftar UMKM Online</p>
            <p className="text-xs text-slate-600">
              Siapkan KTP 16 digit, nama usaha, alamat distrik, dan nomor WhatsApp aktif.
            </p>
            <Link href="/daftar" className="text-xs font-semibold text-cyan-700 hover:underline inline-block">
              Buka Formulir Daftar →
            </Link>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <p className="font-semibold text-slate-900">Panduan Cek &amp; Pengurusan NIB</p>
            <p className="text-xs text-slate-600">
              Cek status pengajuan MKW Anda atau ajukan pendampingan NIB bila terkendala.
            </p>
            <Link href="/cek-status" className="text-xs font-semibold text-cyan-700 hover:underline inline-block">
              Cek Status Sekarang →
            </Link>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <p className="font-semibold text-slate-900">Klinik Pengaduan Satu Pintu</p>
            <p className="text-xs text-slate-600">
              Butuh modal, pelatihan kemasan, atau kendala izin? Laporkan langsung ke admin.
            </p>
            <Link href="/pengaduan" className="text-xs font-semibold text-cyan-700 hover:underline inline-block">
              Buat Pengaduan →
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Data Koperasi */}
      <section id="data-koperasi" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-6 w-6 text-cyan-700" />
              Data Koperasi Kabupaten Manokwari ({koperasiList.length})
            </h2>
            <p className="text-sm text-slate-600">
              Data resmi koperasi aktif yang dikelola langsung oleh Bidang Koperasi DKUKM Kabupaten Manokwari.
            </p>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Koperasi</TableHead>
              <TableHead>Ketua</TableHead>
              <TableHead>Anggota</TableHead>
              <TableHead>Distrik</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {koperasiList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                  Belum ada data koperasi yang tercatat. Admin dapat menambah data koperasi
                  atau mengisi 12 data contoh melalui Dashboard Admin.
                </TableCell>
              </TableRow>
            ) : (
              koperasiList.map((k) => (
                <TableRow key={k.id}>
                  <TableCell>
                    <p className="font-semibold text-slate-900">{k.nama_koperasi}</p>
                    <p className="text-xs text-slate-500">{k.alamat}</p>
                  </TableCell>
                  <TableCell>{k.ketua}</TableCell>
                  <TableCell className="font-semibold">{k.jumlah_anggota}</TableCell>
                  <TableCell>{k.distrik}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        k.status === "AKTIF"
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {k.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>

      {/* Kontak Kantor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-cyan-700" />
            Kontak &amp; Lokasi Kantor Layanan
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-slate-700">
              <MapPin className="h-4 w-4 text-cyan-700 shrink-0" />
              {DINAS_INFO.alamat}
            </p>
            <p className="flex items-center gap-2 text-slate-700">
              <Clock className="h-4 w-4 text-cyan-700 shrink-0" />
              {DINAS_INFO.jamLayanan}
            </p>
          </div>
          <a
            href={buildWaLink(
              DINAS_INFO.teleponWa,
              "Halo Admin DKUKM Manokwari, saya ingin berkonsultasi mengenai koperasi/UMKM."
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="secondary">
              <Phone className="h-4 w-4" />
              Chat WhatsApp Resmi ({DINAS_INFO.teleponWa})
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
