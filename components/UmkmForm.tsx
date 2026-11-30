"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Upload,
  AlertTriangle,
  Share2,
  SearchCheck,
  Loader2,
  FileText,
} from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-compress";
import { useAuth } from "@/components/Providers";
import { DISTRIK_LIST, JENIS_USAHA_LIST } from "@/lib/constants";
import { umkmSchema, type UmkmFormValues } from "@/lib/validations";
import { buildWaLink } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function UmkmForm() {
  const { user } = useAuth();
  const [ktpPreview, setKtpPreview] = useState<{
    name: string;
    dataUrl: string;
    sizeKb: number;
  } | null>(null);
  const [ktpError, setKtpError] = useState("");
  const [usahaPreview, setUsahaPreview] = useState<{
    name: string;
    dataUrl: string;
    sizeKb: number;
  } | null>(null);
  const [usahaError, setUsahaError] = useState("");
  const [serverError, setServerError] = useState<{
    message: string;
    existingKode?: string;
  } | null>(null);
  const [successData, setSuccessData] = useState<{
    kode_umkm: string;
    nama_usaha: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<UmkmFormValues>({
    resolver: zodResolver(umkmSchema),
    defaultValues: {
      nama_usaha: "",
      nama_pemilik: "",
      nik: "",
      jenis_usaha: "Kuliner",
      distrik: "Manokwari Barat",
      alamat: "",
      no_hp: "",
      nib: "",
      deskripsi: "",
      foto_ktp_url: "",
      foto_ktp_data: "",
      foto_usaha_url: "",
    },
  });

  const deskripsiValue = watch("deskripsi") || "";

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setKtpError("");
    const file = e.target.files?.[0];
    if (!file) {
      setKtpPreview(null);
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setKtpError("Format foto KTP harus JPG, PNG, atau WebP.");
      setKtpPreview(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setKtpError("Ukuran file awal maksimal 5 MB.");
      setKtpPreview(null);
      return;
    }

    try {
      const { dataUrl, sizeKb } = await compressImageToDataUrl(file);
      setKtpPreview({ name: file.name, dataUrl, sizeKb });
    } catch (err) {
      setKtpError(err instanceof Error ? err.message : "Gagal memproses foto KTP.");
      setKtpPreview(null);
    }
  }

  async function handleUsahaPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUsahaError("");
    const file = e.target.files?.[0];
    if (!file) {
      setUsahaPreview(null);
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setUsahaError("Format foto produk/usaha harus JPG, PNG, atau WebP.");
      setUsahaPreview(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUsahaError("Ukuran file awal maksimal 5 MB.");
      setUsahaPreview(null);
      return;
    }

    try {
      const { dataUrl, sizeKb } = await compressImageToDataUrl(file);
      setUsahaPreview({ name: file.name, dataUrl, sizeKb });
    } catch (err) {
      setUsahaError(
        err instanceof Error ? err.message : "Gagal memproses foto produk/usaha."
      );
      setUsahaPreview(null);
    }
  }

  async function onSubmit(values: UmkmFormValues) {
    setServerError(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (user) {
        const token = await user.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch("/api/umkm", {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...values,
          foto_ktp_url: "",
          foto_ktp_data: ktpPreview?.dataUrl || "",
          foto_usaha_url: usahaPreview?.dataUrl || "",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError({
          message: data.error || "Pendaftaran gagal disimpan.",
          existingKode: data.existingKode,
        });
        setSubmitting(false);
        return;
      }

      setSuccessData({
        kode_umkm: data.kode_umkm,
        nama_usaha: data.nama_usaha,
      });
    } catch (err) {
      setServerError({
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kendala jaringan. Silakan coba kembali.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (successData) {
    const appUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL || "https://dkukm-manokwari.vercel.app";
    const statusUrl = `${appUrl}/cek-status?q=${encodeURIComponent(
      successData.kode_umkm
    )}`;
    const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
      `Pendaftaran UMKM "${successData.nama_usaha}" berhasil di Portal UMKM Manokwari Satu Pintu! ID Pendaftaran: ${successData.kode_umkm}. Cek status di: ${statusUrl}`
    )}`;

    return (
      <Card className="border-green-200 bg-white shadow-md">
        <CardContent className="p-6 md:p-8 text-center space-y-5">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              Menunggu Verifikasi Admin DKUKM
            </span>
            <h2 className="font-heading text-2xl font-bold text-slate-900 pt-2">
              Pendaftaran UMKM Berhasil!
            </h2>
            <p className="text-sm text-slate-600">
              Simpan ID Pendaftaran berikut untuk mengecek status verifikasi &amp; NIB Anda.
            </p>
          </div>

          <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-5 max-w-sm mx-auto space-y-3">
            <p className="text-xs font-medium text-cyan-800 uppercase tracking-wider">
              ID Pendaftaran UMKM
            </p>
            <p className="font-mono text-2xl md:text-3xl font-extrabold text-cyan-900">
              {successData.kode_umkm}
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {successData.nama_usaha}
            </p>
            <div className="flex justify-center pt-2">
              <div className="p-3 bg-white rounded-xl border border-cyan-100 shadow-sm">
                <QRCodeSVG value={statusUrl} size={136} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Scan QR untuk langsung memantau status verifikasi
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href={`/cek-status?q=${encodeURIComponent(successData.kode_umkm)}`}
              className="w-full sm:w-auto"
            >
              <Button className="w-full">
                <SearchCheck className="h-4 w-4" />
                Cek Status Sekarang
              </Button>
            </Link>
            <a
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="secondary" className="w-full">
                <Share2 className="h-4 w-4" />
                Bagikan ke WhatsApp
              </Button>
            </a>
            <a
              href={buildWaLink(
                null,
                `Halo Admin DKUKM Manokwari, saya baru mendaftarkan UMKM "${successData.nama_usaha}" dengan ID ${successData.kode_umkm}. Mohon dibantu verifikasi.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="outline" className="w-full">
                Hubungi Admin
              </Button>
            </a>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg md:text-xl">
          Formulir Pendaftaran UMKM Kabupaten Manokwari
        </CardTitle>
      </CardHeader>
      <CardContent>
        {serverError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-red-600" />
              <span>{serverError.message}</span>
            </div>
            {serverError.existingKode && (
              <Link
                href={`/cek-status?q=${encodeURIComponent(serverError.existingKode)}`}
                className="shrink-0"
              >
                <Button size="sm" variant="destructive">
                  Cek Status ({serverError.existingKode})
                </Button>
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nama_usaha">
                Nama Usaha <span className="text-red-600">*</span>
              </Label>
              <Input
                id="nama_usaha"
                placeholder="Contoh: Papeda Mama Ani"
                {...register("nama_usaha")}
              />
              {errors.nama_usaha && (
                <p className="text-xs text-red-600 mt-1">{errors.nama_usaha.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="nama_pemilik">
                Nama Pemilik (sesuai KTP) <span className="text-red-600">*</span>
              </Label>
              <Input
                id="nama_pemilik"
                placeholder="Contoh: Ani Wondiwoy"
                {...register("nama_pemilik")}
              />
              {errors.nama_pemilik && (
                <p className="text-xs text-red-600 mt-1">{errors.nama_pemilik.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nik">
                NIK (16 Digit KTP) <span className="text-red-600">*</span>
              </Label>
              <Input
                id="nik"
                inputMode="numeric"
                maxLength={16}
                placeholder="Contoh: 9201011234567890"
                {...register("nik")}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                NIK dijaga kerahasiaannya &amp; digunakan untuk mencegah data ganda.
              </p>
              {errors.nik && (
                <p className="text-xs text-red-600 mt-1">{errors.nik.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="no_hp">
                Nomor HP / WhatsApp Aktif <span className="text-red-600">*</span>
              </Label>
              <Input
                id="no_hp"
                type="tel"
                placeholder="Contoh: 081234567890"
                {...register("no_hp")}
              />
              {errors.no_hp && (
                <p className="text-xs text-red-600 mt-1">{errors.no_hp.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="jenis_usaha">
                Jenis Usaha <span className="text-red-600">*</span>
              </Label>
              <Select id="jenis_usaha" {...register("jenis_usaha")}>
                {JENIS_USAHA_LIST.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </Select>
              {errors.jenis_usaha && (
                <p className="text-xs text-red-600 mt-1">{errors.jenis_usaha.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="distrik">
                Distrik Lokasi Usaha <span className="text-red-600">*</span>
              </Label>
              <Select id="distrik" {...register("distrik")}>
                {DISTRIK_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
              {errors.distrik && (
                <p className="text-xs text-red-600 mt-1">{errors.distrik.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="alamat">
              Alamat Lengkap Usaha <span className="text-red-600">*</span>
            </Label>
            <Input
              id="alamat"
              placeholder="Contoh: Jl. Yos Sudarso No. 12 Sanggeng, Manokwari"
              {...register("alamat")}
            />
            {errors.alamat && (
              <p className="text-xs text-red-600 mt-1">{errors.alamat.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nib">Nomor Induk Berusaha / NIB (Opsional)</Label>
              <Input
                id="nib"
                inputMode="numeric"
                maxLength={13}
                placeholder="Kosongkan jika belum punya NIB"
                {...register("nib")}
              />
              {errors.nib && (
                <p className="text-xs text-red-600 mt-1">{errors.nib.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="ktp_file">Upload Foto KTP (Otomatis Kompres Hemat Kuota, Opsional)</Label>
              <label
                htmlFor="ktp_file"
                className="flex items-center gap-2.5 w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2.5 text-sm text-slate-700 cursor-pointer min-h-[44px]"
              >
                {ktpPreview ? (
                  <>
                    <FileText className="h-4 w-4 text-cyan-700 shrink-0" />
                    <span className="truncate font-medium text-cyan-900">
                      {ktpPreview.name} (Terkompresi: {ktpPreview.sizeKb} KB)
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 text-slate-500 shrink-0" />
                    <span>Pilih foto KTP (JPG/PNG/WebP)</span>
                  </>
                )}
              </label>
              <input
                id="ktp_file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              {ktpPreview && (
                <p className="text-[11px] text-green-700 mt-1">
                  Foto KTP siap dikirim aman (hanya dapat dilihat Admin DKUKM).
                </p>
              )}
              {ktpError && <p className="text-xs text-red-600 mt-1">{ktpError}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="usaha_file">
              Upload Foto Produk / Tempat Usaha (Opsional — Tampil di Katalog)
            </Label>
            <div className="space-y-2.5">
              <label
                htmlFor="usaha_file"
                className="flex items-center gap-2.5 w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2.5 text-sm text-slate-700 cursor-pointer min-h-[44px]"
              >
                {usahaPreview ? (
                  <>
                    <FileText className="h-4 w-4 text-cyan-700 shrink-0" />
                    <span className="truncate font-medium text-cyan-900">
                      {usahaPreview.name} (Terkompresi: {usahaPreview.sizeKb} KB)
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 text-slate-500 shrink-0" />
                    <span>
                      Pilih foto produk atau tempat usaha (JPG/PNG/WebP, opsional)
                    </span>
                  </>
                )}
              </label>
              <input
                id="usaha_file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUsahaPhotoChange}
                className="sr-only"
              />
              {usahaPreview && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <img
                    src={usahaPreview.dataUrl}
                    alt="Pratinjau foto usaha"
                    className="h-24 w-40 object-cover rounded-lg border border-slate-200"
                  />
                  <div className="space-y-1">
                    <p className="text-xs text-green-700 font-medium">
                      Foto siap ditampilkan pada kartu Katalog UMKM setelah terverifikasi.
                    </p>
                    <button
                      type="button"
                      onClick={() => setUsahaPreview(null)}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Hapus foto ini
                    </button>
                  </div>
                </div>
              )}
              {!usahaPreview && (
                <p className="text-[11px] text-slate-500">
                  Jika dikosongkan, kartu usaha di katalog tetap tampil rapi dengan warna tema kategori.
                </p>
              )}
              {usahaError && <p className="text-xs text-red-600 mt-1">{usahaError}</p>}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="deskripsi">Deskripsi Usaha / Produk (Opsional)</Label>
              <span className="text-xs text-slate-400">
                {deskripsiValue.length}/500
              </span>
            </div>
            <Textarea
              id="deskripsi"
              maxLength={500}
              placeholder="Ceritakan produk unggulan, layanan, atau jam buka usaha Anda..."
              {...register("deskripsi")}
            />
            {errors.deskripsi && (
              <p className="text-xs text-red-600 mt-1">{errors.deskripsi.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menyimpan Pendaftaran...
              </>
            ) : (
              "Daftarkan UMKM Sekarang"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
