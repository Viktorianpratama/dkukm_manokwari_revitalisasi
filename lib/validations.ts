import { z } from "zod";
import {
  DISTRIK_LIST,
  JENIS_USAHA_LIST,
  KATEGORI_PENGADUAN_LIST,
} from "./constants";

const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

export const umkmSchema = z.object({
  nama_usaha: z
    .string()
    .trim()
    .min(3, "Nama usaha minimal 3 karakter")
    .max(100, "Nama usaha maksimal 100 karakter"),
  nama_pemilik: z
    .string()
    .trim()
    .min(3, "Nama pemilik minimal 3 karakter")
    .max(100, "Nama pemilik maksimal 100 karakter"),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, "NIK harus tepat 16 digit angka sesuai KTP"),
  jenis_usaha: z.enum(JENIS_USAHA_LIST, {
    errorMap: () => ({ message: "Pilih salah satu jenis usaha" }),
  }),
  distrik: z.enum(DISTRIK_LIST, {
    errorMap: () => ({ message: "Pilih distrik lokasi usaha" }),
  }),
  alamat: z
    .string()
    .trim()
    .min(5, "Alamat lengkap minimal 5 karakter")
    .max(250, "Alamat maksimal 250 karakter"),
  no_hp: z
    .string()
    .trim()
    .regex(phoneRegex, "Nomor HP / WhatsApp tidak valid (contoh: 081234567890)"),
  nib: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^\d{13}$/.test(val),
      "Jika diisi, NIB harus 13 digit angka"
    )
    .optional()
    .default(""),
  deskripsi: z
    .string()
    .trim()
    .max(500, "Deskripsi usaha maksimal 500 karakter")
    .optional()
    .default(""),
  foto_ktp_url: z.string().optional().default(""),
  foto_ktp_data: z
    .string()
    .refine(
      (val) => val === "" || (val.startsWith("data:image/") && val.length <= 700_000),
      "Format foto KTP tidak valid atau ukuran setelah kompresi terlalu besar"
    )
    .optional()
    .default(""),
  foto_usaha_url: z
    .string()
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("https://") ||
        (val.startsWith("data:image/") && val.length <= 700_000),
      "Format foto produk/usaha tidak valid atau terlalu besar"
    )
    .optional()
    .default(""),
});

export type UmkmFormValues = z.infer<typeof umkmSchema>;

export const umkmUpdateWargaSchema = umkmSchema.omit({ nik: true });

export const pengaduanSchema = z.object({
  nama_pelapor: z
    .string()
    .trim()
    .min(3, "Nama pelapor minimal 3 karakter")
    .max(100, "Nama pelapor maksimal 100 karakter"),
  no_hp: z
    .string()
    .trim()
    .regex(phoneRegex, "Nomor HP / WhatsApp tidak valid (contoh: 081234567890)"),
  kategori: z.enum(KATEGORI_PENGADUAN_LIST, {
    errorMap: () => ({ message: "Pilih kategori pengaduan" }),
  }),
  umkm_id: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^MKW-\d{4}-\d{4}$/i.test(val),
      "Format ID UMKM tidak valid (contoh: MKW-2026-0001)"
    )
    .optional()
    .default(""),
  judul: z
    .string()
    .trim()
    .min(5, "Judul pengaduan minimal 5 karakter")
    .max(120, "Judul pengaduan maksimal 120 karakter"),
  isi: z
    .string()
    .trim()
    .min(10, "Jelaskan kendala minimal 10 karakter")
    .max(1500, "Isi pengaduan maksimal 1500 karakter"),
});

export type PengaduanFormValues = z.infer<typeof pengaduanSchema>;

export const koperasiSchema = z.object({
  nama_koperasi: z
    .string()
    .trim()
    .min(3, "Nama koperasi minimal 3 karakter")
    .max(120, "Nama koperasi maksimal 120 karakter"),
  nomor_badan_hukum: z.string().trim().max(80).optional().default(""),
  ketua: z
    .string()
    .trim()
    .min(3, "Nama ketua minimal 3 karakter")
    .max(100, "Nama ketua maksimal 100 karakter"),
  jumlah_anggota: z.coerce
    .number()
    .int("Jumlah anggota harus bilangan bulat")
    .min(0, "Jumlah anggota tidak boleh negatif")
    .max(100000),
  distrik: z.enum(DISTRIK_LIST, {
    errorMap: () => ({ message: "Pilih distrik koperasi" }),
  }),
  alamat: z
    .string()
    .trim()
    .min(5, "Alamat minimal 5 karakter")
    .max(250),
  status: z.enum(["AKTIF", "NONAKTIF"]).default("AKTIF"),
});

export type KoperasiFormValues = z.infer<typeof koperasiSchema>;

export const beritaSchema = z.object({
  judul: z.string().trim().min(5, "Judul minimal 5 karakter").max(150),
  ringkasan: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(300),
  isi: z.string().trim().min(10, "Isi minimal 10 karakter").max(3000),
  tipe: z.enum(["BERITA", "AGENDA", "PENGUMUMAN"]).default("BERITA"),
  tanggal_kegiatan: z.string().trim().optional().default(""),
  lokasi: z.string().trim().optional().default(""),
  published: z.boolean().default(true),
});

export type BeritaFormValues = z.infer<typeof beritaSchema>;
