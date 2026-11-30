"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Loader2,
  AlertCircle,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { STATUS_PENGADUAN_META } from "@/lib/constants";
import type { Pengaduan } from "@/lib/types";
import { buildWaLink, formatTanggalId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function CekPengaduanContent() {
  const searchParams = useSearchParams();
  const initialKode = searchParams.get("kode") || "";

  const [kode, setKode] = useState(initialKode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pengaduan, setPengaduan] = useState<Pengaduan | null>(null);

  async function fetchAduan(code: string) {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError("Masukkan kode pengaduan (contoh: ADU-2026-0001).");
      return;
    }

    setError("");
    setLoading(true);
    setPengaduan(null);

    try {
      const res = await fetch(`/api/pengaduan?kode=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pengaduan tidak ditemukan.");
      } else {
        setPengaduan(data.pengaduan);
      }
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialKode) {
      fetchAduan(initialKode);
    }
  }, [initialKode]);

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
      <Link
        href="/pengaduan"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-cyan-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Form Pengaduan
      </Link>

      <div className="space-y-2">
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900">
          Lacak Status Pengaduan
        </h1>
        <p className="text-sm text-slate-600">
          Masukkan kode pengaduan (format <code className="font-mono">ADU-2026-XXXX</code>)
          untuk melihat progres dan balasan dari Admin DKUKM.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 md:p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchAduan(kode);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
              <Input
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: ADU-2026-0001"
                className="pl-9 font-mono uppercase"
              />
            </div>
            <Button type="submit" disabled={loading} className="sm:w-auto w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mencari...
                </>
              ) : (
                "Cek Pengaduan"
              )}
            </Button>
          </form>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {pengaduan && (
        <Card>
          <CardHeader className="bg-slate-50/70 border-b border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xs font-bold text-cyan-700">
                  {pengaduan.kode_aduan} • {pengaduan.kategori}
                </p>
                <CardTitle className="text-lg mt-0.5">{pengaduan.judul}</CardTitle>
              </div>
              <span
                className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold ${
                  STATUS_PENGADUAN_META[pengaduan.status].badgeClass
                }`}
              >
                {STATUS_PENGADUAN_META[pengaduan.status].label}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-5 md:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Pelapor</p>
                <p className="font-medium text-slate-900">{pengaduan.nama_pelapor}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Waktu Laporan</p>
                <p className="text-slate-700">{formatTanggalId(pengaduan.created_at)}</p>
              </div>
              {pengaduan.umkm_id && (
                <div>
                  <p className="text-xs text-slate-500">Terkait ID UMKM</p>
                  <Link
                    href={`/cek-status?q=${encodeURIComponent(pengaduan.umkm_id)}`}
                    className="font-mono font-semibold text-cyan-700 hover:underline"
                  >
                    {pengaduan.umkm_id}
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                Isi Pengaduan
              </p>
              <p className="whitespace-pre-line">{pengaduan.isi}</p>
            </div>

            {pengaduan.balasan_admin ? (
              <div className="rounded-xl bg-green-50 border border-green-200 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-green-800 font-semibold text-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Tanggapan Resmi Admin DKUKM</span>
                </div>
                <p className="text-sm text-green-950 whitespace-pre-line">
                  {pengaduan.balasan_admin}
                </p>
                <p className="text-[11px] text-green-700 pt-1">
                  Diperbarui: {formatTanggalId(pengaduan.updated_at)}
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-2.5 text-sm text-amber-900">
                <Clock className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Pengaduan sedang menunggu tanggapan petugas DKUKM Manokwari.
                </span>
              </div>
            )}

            <a
              href={buildWaLink(
                null,
                `Halo Admin DKUKM Manokwari, saya menanyakan tindak lanjut pengaduan ${pengaduan.kode_aduan}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <Button variant="secondary">
                <MessageCircle className="h-4 w-4" />
                Hubungi Admin via WhatsApp
              </Button>
            </a>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function CekPengaduanPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
          Memuat pelacak pengaduan...
        </div>
      }
    >
      <CekPengaduanContent />
    </React.Suspense>
  );
}
