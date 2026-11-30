export const JENIS_USAHA_LIST = [
  "Kuliner",
  "Kerajinan",
  "Perikanan",
  "Pertanian",
  "Jasa",
  "Lainnya",
] as const;

export type JenisUsaha = (typeof JENIS_USAHA_LIST)[number];

export const DISTRIK_LIST = [
  "Manokwari Barat",
  "Manokwari Timur",
  "Manokwari Utara",
  "Manokwari Selatan",
  "Warmare",
  "Prafi",
  "Manokwari",
  "Sidey",
  "Masni",
] as const;

export type Distrik = (typeof DISTRIK_LIST)[number];

export const STATUS_UMKM_LIST = [
  "MENUNGGU_VERIFIKASI",
  "TERVERIFIKASI",
  "BUTUH_PERBAIKAN",
  "DITOLAK",
] as const;

export type StatusUmkm = (typeof STATUS_UMKM_LIST)[number];

export const KATEGORI_PENGADUAN_LIST = [
  "NIB Tidak Keluar",
  "Data Tidak Muncul",
  "Butuh Modal",
  "Butuh Pelatihan",
  "Izin Lambat",
  "Lainnya",
] as const;

export type KategoriPengaduan = (typeof KATEGORI_PENGADUAN_LIST)[number];

export const STATUS_PENGADUAN_LIST = [
  "BARU",
  "DIPROSES",
  "SELESAI",
] as const;

export type StatusPengaduan = (typeof STATUS_PENGADUAN_LIST)[number];

export type StatusKoperasi = "AKTIF" | "NONAKTIF";

export type AdminRole = "super_admin" | "admin" | "petugas";

export const DINAS_INFO = {
  nama: "Dinas Koperasi dan UKM Kabupaten Manokwari",
  namaSingkat: "DKUKM Manokwari",
  portalNama: "Portal UMKM Manokwari Satu Pintu",
  alamat: "Jl. Karya Abri No. 05 / Jl. Pahlawan Sanggeng, Distrik Manokwari Barat, Kabupaten Manokwari, Papua Barat",
  alamatSingkat: "JALAN KARYA ABRI 05 SANGGENG, MANOKWARI",
  jamLayanan: "Senin - Jumat, 09:00 - 16:00 WIT (Istirahat 12:00 - 13:00 WIT)",
  teleponWa: "+62 822-6651-6890",
  email: "dinaskoperasiukm7@gmail.com",
  instagram: "https://www.instagram.com/dinkopukmkab.manokwari/",
  youtube: "https://www.youtube.com/@dinkopchanel",
  websiteLama: "https://dinkopukm.manokwarikab.go.id",
  logoUrl: "/logo-manokwari.svg",
};

export const STATUS_UMKM_META: Record<
  StatusUmkm,
  { label: string; badgeClass: string; description: string }
> = {
  MENUNGGU_VERIFIKASI: {
    label: "Menunggu Verifikasi",
    badgeClass: "bg-amber-100 text-amber-800 border border-amber-200",
    description: "Pengajuan sudah diterima dan sedang antre diperiksa petugas DKUKM.",
  },
  TERVERIFIKASI: {
    label: "Terverifikasi",
    badgeClass: "bg-green-100 text-green-700 border border-green-200",
    description: "Usaha telah diverifikasi resmi oleh DKUKM dan tampil di Katalog UMKM.",
  },
  BUTUH_PERBAIKAN: {
    label: "Butuh Perbaikan",
    badgeClass: "bg-red-100 text-red-700 border border-red-200",
    description: "Ada data atau dokumen yang perlu diperbaiki oleh pelaku usaha.",
  },
  DITOLAK: {
    label: "Ditolak",
    badgeClass: "bg-slate-200 text-slate-700 border border-slate-300",
    description: "Pengajuan belum memenuhi ketentuan. Silakan cek catatan admin.",
  },
};

export const STATUS_PENGADUAN_META: Record<
  StatusPengaduan,
  { label: string; badgeClass: string }
> = {
  BARU: {
    label: "Baru",
    badgeClass: "bg-amber-100 text-amber-800 border border-amber-200",
  },
  DIPROSES: {
    label: "Diproses",
    badgeClass: "bg-cyan-100 text-cyan-800 border border-cyan-200",
  },
  SELESAI: {
    label: "Selesai",
    badgeClass: "bg-green-100 text-green-700 border border-green-200",
  },
};
