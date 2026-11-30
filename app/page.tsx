import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  FilePlus2,
  MessageSquareWarning,
  SearchCheck,
  Store,
  AlertTriangle,
  Newspaper,
  Calendar,
  BookOpen,
} from "lucide-react";
import {
  getLatestVerifiedUmkm,
  getPortalStats,
  getPublishedBerita,
} from "@/lib/firestore-helpers";
import { DINAS_INFO } from "@/lib/constants";
import { UmkmCard } from "@/components/UmkmCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ stats, configured }, latestUmkm, beritaList] = await Promise.all([
    getPortalStats(),
    getLatestVerifiedUmkm(6),
    getPublishedBerita(3),
  ]);

  return (
    <div className="space-y-12 md:space-y-16">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-cyan-50 via-white to-green-50 border-b border-slate-200 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-cyan-200 text-xs font-semibold text-cyan-800 shadow-sm">
              <BadgeCheck className="h-4 w-4 text-green-700" />
              <span>Resmi: {DINAS_INFO.nama}</span>
            </div>

            <h1 className="font-heading text-[28px] sm:text-4xl md:text-[44px] font-extrabold text-slate-900 leading-tight">
              Portal UMKM Manokwari{" "}
              <span className="text-cyan-700">Satu Pintu</span>
            </h1>

            <p className="text-sm md:text-base text-slate-700 leading-relaxed max-w-2xl">
              Selamat datang di portal resmi Dinas Koperasi dan UKM Kabupaten Manokwari
              yang telah diperbarui. Kini pelaku usaha di seluruh 9 distrik dapat{" "}
              <strong>Daftar UMKM (&lt; 3 menit)</strong>,{" "}
              <strong>Cek Status NIB</strong>, masuk <strong>Katalog Resmi</strong>,
              dan menyampaikan <strong>Pengaduan</strong> dalam satu tempat.
            </p>

            {!configured && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs md:text-sm text-amber-900">
                <strong>Informasi Sistem:</strong> Layanan data terpadu sedang dalam
                penyiapan koneksi awal. Hubungi administrator DKUKM apabila data belum tampil.
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link href="/daftar" className="w-full sm:w-auto">
                <Button size="lg" className="w-full">
                  <FilePlus2 className="h-4 w-4" />
                  Daftar UMKM Sekarang
                </Button>
              </Link>
              <Link href="/cek-status" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full">
                  <SearchCheck className="h-4 w-4 text-cyan-700" />
                  Cek Status NIB / MKW
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-700" />
                Membangun Koperasi Daerah
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-700" />
                Memajukan UKM Manokwari
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-700" />
                Hemat Kuota (Lite Mode)
              </span>
            </div>
          </div>

          {/* Quick Service Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/daftar"
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-2"
            >
              <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                <FilePlus2 className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">1. Daftar UMKM</h2>
              <p className="text-xs text-slate-600">
                Isi data usaha &amp; KTP, langsung dapat ID MKW-2026 &amp; QR.
              </p>
            </Link>

            <Link
              href="/cek-status"
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-2"
            >
              <div className="h-10 w-10 rounded-xl bg-green-50 text-green-700 flex items-center justify-center">
                <SearchCheck className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">2. Cek Status NIB</h2>
              <p className="text-xs text-slate-600">
                Pantau progres verifikasi admin atau perbaiki data kurang dari 10 detik.
              </p>
            </Link>

            <Link
              href="/katalog"
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-2"
            >
              <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                <Store className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">3. Katalog UMKM</h2>
              <p className="text-xs text-slate-600">
                Cari produk UMKM terverifikasi dari 9 distrik Kabupaten Manokwari.
              </p>
            </Link>

            <Link
              href="/pengaduan"
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-2"
            >
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <MessageSquareWarning className="h-5 w-5" />
              </div>
              <h2 className="font-semibold text-slate-900">4. Pengaduan</h2>
              <p className="text-xs text-slate-600">
                Laporkan kendala NIB, pelatihan, atau modal dengan kode lacak ADU-.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* REAL-TIME FIRESTORE STATS (REPLACES "JUMLAH KOPERASI 0, JUMLAH UKM 0") */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="font-heading text-[22px] md:text-[30px] font-bold text-slate-900">
              Data Koperasi &amp; UKM Real-Time
            </h2>
            <p className="text-sm text-slate-600">
              Dihitung langsung secara real-time dari basis data resmi DKUKM Manokwari
              (bukan angka statis 0).
            </p>
          </div>
          <Link
            href="/profil#data-koperasi"
            className="text-sm font-semibold text-cyan-700 hover:underline inline-flex items-center gap-1"
          >
            Lihat Detail Data Koperasi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card className="border-cyan-200">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between text-cyan-700">
                <span className="text-xs font-semibold uppercase">Total UMKM Terdata</span>
                <Store className="h-5 w-5" />
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
                {stats.totalUmkm}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {stats.umkmMenunggu} menunggu verifikasi
              </p>
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-green-50/40">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between text-green-700">
                <span className="text-xs font-semibold uppercase">UMKM Terverifikasi</span>
                <BadgeCheck className="h-5 w-5" />
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-green-700 mt-2">
                {stats.umkmTerverifikasi}
              </p>
              <p className="text-xs text-slate-600 mt-1">Tayang di Katalog Resmi</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between text-cyan-700">
                <span className="text-xs font-semibold uppercase">Jumlah Koperasi</span>
                <Building2 className="h-5 w-5" />
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
                {stats.totalKoperasi}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {stats.koperasiAktif} koperasi aktif
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between text-amber-600">
                <span className="text-xs font-semibold uppercase">Pengaduan Selesai</span>
                <MessageSquareWarning className="h-5 w-5" />
              </div>
              <p className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
                {stats.pengaduanSelesai}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Dari total {stats.totalPengaduan} aduan masuk
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 6 UMKM TERBARU */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="font-heading text-[22px] md:text-[30px] font-bold text-slate-900">
              UMKM Terverifikasi Terbaru
            </h2>
            <p className="text-sm text-slate-600">
              Pelaku usaha lokal Kabupaten Manokwari yang telah lolos verifikasi DKUKM.
            </p>
          </div>
          <Link
            href="/katalog"
            className="text-sm font-semibold text-cyan-700 hover:underline inline-flex items-center gap-1"
          >
            Buka Semua Katalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {latestUmkm.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center space-y-3">
              <p className="font-semibold text-slate-800">
                Belum ada UMKM terverifikasi — Jadilah yang pertama!
              </p>
              <p className="text-sm text-slate-500">
                Daftarkan usaha Anda di menu Daftar UMKM atau login Admin untuk
                memverifikasi data pengajuan.
              </p>
              <Link href="/daftar" className="inline-block">
                <Button>Daftar UMKM Sekarang</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {latestUmkm.map((u) => (
              <UmkmCard key={u.kode_umkm} umkm={u} />
            ))}
          </div>
        )}
      </section>

      {/* BERITA & AGENDA DINAS (MODERNISASI WEBSITE LAMA) */}
      <section className="bg-white border-y border-slate-200 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-heading text-[22px] md:text-[30px] font-bold text-slate-900">
                Berita, Agenda &amp; Layanan Dinas
              </h2>
              <p className="text-sm text-slate-600">
                Informasi kegiatan resmi Dinas Koperasi dan UKM Kabupaten Manokwari.
              </p>
            </div>
            <Link
              href="/profil"
              className="text-sm font-semibold text-cyan-700 hover:underline inline-flex items-center gap-1"
            >
              Profil Dinas &amp; E-Book Panduan <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {beritaList.length > 0 ? (
              beritaList.map((b) => (
                <Card key={b.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between text-xs text-cyan-700 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        {b.tipe === "AGENDA" ? (
                          <Calendar className="h-3.5 w-3.5" />
                        ) : (
                          <Newspaper className="h-3.5 w-3.5" />
                        )}
                        {b.tipe}
                      </span>
                      {b.tanggal_kegiatan && (
                        <span className="text-slate-500 font-normal">
                          {b.tanggal_kegiatan}
                        </span>
                      )}
                    </div>
                    <CardTitle className="text-base mt-1">{b.judul}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs md:text-sm text-slate-600 space-y-2">
                    <p>{b.ringkasan}</p>
                    {b.lokasi && (
                      <p className="text-xs text-slate-500">Lokasi: {b.lokasi}</p>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <BookOpen className="h-4 w-4 text-cyan-700" />
                      Panduan Pendaftaran NIB &amp; UMKM
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    Siapkan KTP (16 digit NIK) dan nomor WhatsApp aktif untuk mendaftar
                    kurang dari 3 menit melalui menu Daftar UMKM.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Building2 className="h-4 w-4 text-cyan-700" />
                      Pembinaan Koperasi Daerah
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    Pemutakhiran data koperasi aktif seluruh 9 distrik di Kabupaten
                    Manokwari terintegrasi dengan dashboard dinas.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <MessageSquareWarning className="h-4 w-4 text-cyan-700" />
                      Klinik Konsultasi &amp; Pengaduan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    Pelaku usaha dapat menyampaikan kendala perizinan, NIB, atau
                    kebutuhan pelatihan langsung secara daring.
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </section>

      {/* BUKTI MASALAH (BEFORE VS AFTER) + KUTIPAN OMBUDSMAN */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pb-4">
        <div className="space-y-2 mb-6">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
            Studi Kasus Tata Kelola TI (IT Governance)
          </span>
          <h2 className="font-heading text-[22px] md:text-[30px] font-bold text-slate-900">
            Mengapa Revitalisasi Ini Dilakukan? (Before vs After)
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-red-200 bg-red-50/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-5 w-5" />
                Sebelum Revitalisasi (dinkopukm.manokwarikab.go.id)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Teks hero rusak: <em>&quot;Selamat Datangdi Website Resmi...&quot;</em>{" "}
                  terulang 4x tanpa spasi.
                </li>
                <li>
                  Statistik menampilkan <strong>JUMLAH KOPERASI: 0</strong> dan{" "}
                  <strong>JUMLAH UKM: 0</strong> karena database tidak terhubung.
                </li>
                <li>
                  Tidak ada form daftar UMKM online, cek status NIB, maupun pengaduan
                  terlacak.
                </li>
                <li>
                  Footer salah menuliskan zona waktu <strong>WIB</strong> padahal
                  Manokwari menggunakan <strong>WIT</strong>.
                </li>
              </ul>
              <blockquote className="rounded-xl bg-white border border-red-200 p-4 text-xs text-slate-700 italic">
                &quot;Kepala Perwakilan Ombudsman RI Papua Barat, Musa Sombuk
                mengungkapkan dari 47 Organisasi Perangkat Daerah (OPD) di lingkungan
                Pemerintah Provinsi Papua Barat hanya 6 OPD yang memiliki website aktif
                dan terupdate.&quot; — Tabura Pos / Ombudsman RI Papua Barat (4 Juli 2022)
              </blockquote>
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-green-50/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <CheckCircle2 className="h-5 w-5" />
                Sesudah Revitalisasi (Portal Satu Pintu)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Terhubung langsung ke <strong>sistem data terpadu DKUKM</strong>{" "}
                  dengan statistik real-time (saat ini {stats.totalUmkm} UMKM &amp;{" "}
                  {stats.totalKoperasi} Koperasi).
                </li>
                <li>
                  Alur satu pintu lengkap: <strong>Daftar (&lt; 3 menit)</strong> →{" "}
                  <strong>Cek Status MKW/NIK</strong> → <strong>Admin Verifikasi</strong> →{" "}
                  <strong>Tayang di Katalog</strong>.
                </li>
                <li>
                  Pengaduan resmi dengan kode pelacakan <code className="font-mono">ADU-</code>{" "}
                  dan balasan langsung dari admin.
                </li>
                <li>
                  Mendukung <strong>Lite Mode</strong> untuk jaringan 3G di distrik serta{" "}
                  <strong>Audit Log &amp; Export Excel 1 klik</strong> untuk tata kelola dinas.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
