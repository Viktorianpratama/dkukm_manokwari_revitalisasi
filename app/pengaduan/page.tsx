"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MessageSquareWarning,
  CheckCircle2,
  SearchCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { KATEGORI_PENGADUAN_LIST } from "@/lib/constants";
import { pengaduanSchema, type PengaduanFormValues } from "@/lib/validations";
import { useAuth } from "@/components/Providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PengaduanPage() {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [createdKode, setCreatedKode] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PengaduanFormValues>({
    resolver: zodResolver(pengaduanSchema),
    defaultValues: {
      nama_pelapor: "",
      no_hp: "",
      kategori: "NIB Tidak Keluar",
      umkm_id: "",
      judul: "",
      isi: "",
    },
  });

  async function onSubmit(values: PengaduanFormValues) {
    setServerError("");
    setSubmitting(true);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (user) {
        const token = await user.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch("/api/pengaduan", {
        method: "POST",
        headers,
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Gagal mengirim pengaduan.");
        setSubmitting(false);
        return;
      }

      setCreatedKode(data.kode_aduan);
    } catch {
      setServerError("Kendala jaringan. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
            Pengaduan Satu Pintu DKUKM
          </span>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900">
            Layanan Pengaduan &amp; Kendala UMKM
          </h1>
          <p className="text-sm md:text-base text-slate-600">
            Laporkan kendala NIB, data usaha, kebutuhan pelatihan, atau permodalan langsung
            ke Admin DKUKM Manokwari tanpa perlu pindah ke website lain.
          </p>
        </div>

        <Link href="/pengaduan/cek" className="shrink-0">
          <Button variant="outline">
            <SearchCheck className="h-4 w-4 text-cyan-700" />
            Lacak Kode ADU
          </Button>
        </Link>
      </div>

      {createdKode ? (
        <Card className="border-green-200 shadow-md">
          <CardContent className="p-6 md:p-8 text-center space-y-5">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-slate-900">
                Pengaduan Anda Terdaftar!
              </h2>
              <p className="text-sm text-slate-600">
                Simpan kode pengaduan di bawah untuk melihat tanggapan resmi Admin DKUKM.
              </p>
            </div>
            <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-5 max-w-xs mx-auto">
              <p className="text-xs font-medium text-cyan-800 uppercase">
                Kode Pengaduan
              </p>
              <p className="font-mono text-2xl font-extrabold text-cyan-900 mt-1">
                {createdKode}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link href={`/pengaduan/cek?kode=${encodeURIComponent(createdKode)}`}>
                <Button className="w-full sm:w-auto">
                  <SearchCheck className="h-4 w-4" />
                  Cek Status &amp; Balasan Admin
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => setCreatedKode("")}
                className="w-full sm:w-auto"
              >
                Kirim Pengaduan Lain
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-lg md:text-xl">
              <MessageSquareWarning className="h-5 w-5 text-cyan-700" />
              Formulir Pengaduan Resmi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {serverError && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nama_pelapor">
                    Nama Pelapor <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="nama_pelapor"
                    placeholder="Contoh: Mama Ani"
                    {...register("nama_pelapor")}
                  />
                  {errors.nama_pelapor && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.nama_pelapor.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="no_hp">
                    No. HP / WhatsApp <span className="text-red-600">*</span>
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
                  <Label htmlFor="kategori">
                    Kategori Kendala <span className="text-red-600">*</span>
                  </Label>
                  <Select id="kategori" {...register("kategori")}>
                    {KATEGORI_PENGADUAN_LIST.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </Select>
                  {errors.kategori && (
                    <p className="text-xs text-red-600 mt-1">{errors.kategori.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="umkm_id">ID UMKM / MKW (Opsional)</Label>
                  <Input
                    id="umkm_id"
                    placeholder="Contoh: MKW-2026-0001"
                    {...register("umkm_id")}
                  />
                  {errors.umkm_id && (
                    <p className="text-xs text-red-600 mt-1">{errors.umkm_id.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="judul">
                  Judul Pengaduan <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="judul"
                  placeholder="Contoh: NIB belum terbit setelah daftar minggu lalu"
                  {...register("judul")}
                />
                {errors.judul && (
                  <p className="text-xs text-red-600 mt-1">{errors.judul.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="isi">
                  Penjelasan Lengkap Kendala <span className="text-red-600">*</span>
                </Label>
                <Textarea
                  id="isi"
                  placeholder="Jelaskan kendala atau bantuan yang dibutuhkan..."
                  {...register("isi")}
                />
                {errors.isi && (
                  <p className="text-xs text-red-600 mt-1">{errors.isi.message}</p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengirim Pengaduan...
                  </>
                ) : (
                  "Kirim Pengaduan Sekarang"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
