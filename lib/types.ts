import type {
  AdminRole,
  Distrik,
  JenisUsaha,
  KategoriPengaduan,
  StatusKoperasi,
  StatusPengaduan,
  StatusUmkm,
} from "./constants";

export interface Umkm {
  id: string;
  kode_umkm: string;
  nama_usaha: string;
  nama_pemilik: string;
  nik: string;
  nik_masked?: string;
  jenis_usaha: JenisUsaha;
  distrik: Distrik;
  alamat: string;
  no_hp: string;
  nib?: string;
  deskripsi?: string;
  foto_ktp_url?: string;
  has_ktp?: boolean;
  foto_usaha_url?: string;
  status: StatusUmkm;
  alasan_penolakan?: string;
  is_sample?: boolean;
  owner_uid?: string;
  verified_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Pengaduan {
  id: string;
  kode_aduan: string;
  umkm_id?: string | null;
  nama_pelapor: string;
  no_hp: string;
  kategori: KategoriPengaduan;
  judul: string;
  isi: string;
  status: StatusPengaduan;
  balasan_admin?: string;
  handled_by?: string;
  owner_uid?: string;
  created_at: string;
  updated_at: string;
}

export interface Koperasi {
  id: string;
  nama_koperasi: string;
  nomor_badan_hukum?: string;
  ketua: string;
  jumlah_anggota: number;
  distrik: Distrik | string;
  alamat: string;
  status: StatusKoperasi;
  is_sample?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface AdminUser {
  uid: string;
  email: string;
  nama: string;
  role: AdminRole;
  aktif: boolean;
  created_at: string;
}

export interface CitizenUser {
  uid: string;
  email: string;
  nama: string;
  no_hp?: string;
  distrik?: string;
  role: "pelaku_umkm";
  created_at: string;
}

export interface BeritaAgenda {
  id: string;
  judul: string;
  ringkasan: string;
  isi: string;
  tipe: "BERITA" | "AGENDA" | "PENGUMUMAN";
  tanggal_kegiatan?: string;
  lokasi?: string;
  published: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_email: string;
  actor_role: string;
  action: string;
  target_collection: string;
  target_id: string;
  detail: string;
  created_at: string;
}

export interface PortalStats {
  totalUmkm: number;
  umkmTerverifikasi: number;
  umkmMenunggu: number;
  umkmPerbaikan: number;
  totalKoperasi: number;
  koperasiAktif: number;
  totalPengaduan: number;
  pengaduanBaru: number;
  pengaduanSelesai: number;
}
