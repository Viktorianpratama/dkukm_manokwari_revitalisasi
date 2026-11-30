"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MessageCircle,
  Edit3,
  AlertCircle,
  Loader2,
  CheckCircle2,
  MapPin,
  Store,
} from "lucide-react";
import {
  DISTRIK_LIST,
  JENIS_USAHA_LIST,
  STATUS_UMKM_META,
} from "@/lib/constants";
import type { Umkm } from "@/lib/types";
import { buildWaLink, formatTanggalId } from "@/lib/utils";
import { compressImageToDataUrl } from "@/lib/image-compress";
import { StatusTimeline } from "@/components/StatusTimeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function CekStatusContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Umkm[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingItem, setEditingItem] = useState<Umkm | null>(null);
  const [nikConfirm, setNikConfirm] = useState("");
  const [editValues, setEditValues] = useState({
    nama_usaha: "",
    nama_pemilik: "",
    jenis_usaha: "Kuliner",
    distrik: "Manokwari Barat",
    alamat: "",
    no_hp: "",
    nib: "",
    deskripsi: "",
  });
  const [editKtpDataUrl, setEditKtpDataUrl] = useState("");
  const [editKtpLabel, setEditKtpLabel] = useState("");
  const [editUsahaUrl, setEditUsahaUrl] = useState("");
  const [editUsahaLabel, setEditUsahaLabel] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editMessage, setEditMessage] = useState("");
  const [editError, setEditError] = useState("");

  async function runSearch(searchTerm: string) {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setError("Masukkan ID MKW, NIK 16 digit, atau Nama Usaha.");
      return;
    }

    setError("");
    setLoading(true);
    setSearched(true);
    setEditingItem(null);

    try {
      const res = await fetch(
        `/api/umkm/status?q=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memeriksa status.");
        setResults([]);
      } else {
        setResults(data.results || []);
      }
    } catch {
      setError("Gagal menghubungi server. Periksa koneksi internet Anda.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery) {
      runSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  function openEdit(item: Umkm) {
    setEditingItem(item);
    setNikConfirm("");
    setEditError("");
    setEditMessage("");
    setEditKtpDataUrl("");
    setEditKtpLabel("");
    setEditUsahaUrl("");
    setEditUsahaLabel("");
    setEditValues({
      nama_usaha: item.nama_usaha,
      nama_pemilik: item.nama_pemilik,
      jenis_usaha: item.jenis_usaha,
      distrik: item.distrik,
      alamat: item.alamat,
      no_hp: item.no_hp,
      nib: item.nib || "",
      deskripsi: item.deskripsi || "",
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setEditError("");
    setEditMessage("");
    setSavingEdit(true);

    try {
      const res = await fetch("/api/umkm/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode_umkm: editingItem.kode_umkm,
          nik_verifikasi: nikConfirm.trim(),
          ...editValues,
          foto_ktp_data: editKtpDataUrl,
          foto_usaha_url: editUsahaUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Gagal menyimpan perbaikan data.");
        setSavingEdit(false);
        return;
      }

      setResults((prev) =>
        prev.map((r) => (r.kode_umkm === editingItem.kode_umkm ? data.umkm : r))
      );
      setEditingItem(null);
      setEditMessage(
        `Data ${editingItem.kode_umkm} berhasil diperbarui dan dikirim ulang untuk verifikasi.`
      );
    } catch {
      setEditError("Terjadi kesalahan jaringan saat memperbarui data.");
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
      <div className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
          Lacak Status &amp; NIB Secara Real-Time
        </span>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900">
          Cek Status Pendaftaran UMKM &amp; NIB
        </h1>
        <p className="text-sm md:text-base text-slate-600">
          Masukkan <strong>Kode ID (contoh: MKW-2026-0001)</strong>,{" "}
          <strong>NIK 16 digit</strong>, atau <strong>Nama Usaha</strong> Anda.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 md:p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: MKW-2026-0001 atau 9201011234567890 atau Papeda"
                className="pl-9"
              />
            </div>
            <Button type="submit" disabled={loading} className="sm:w-auto w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mencari...
                </>
              ) : (
                "Cek Status"
              )}
            </Button>
          </form>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {editMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{editMessage}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {searched && !loading && results.length === 0 && !error && (
        <Card className="border-amber-200 bg-amber-50/60">
          <CardContent className="p-6 text-center space-y-3">
            <p className="font-semibold text-slate-900">
              Tidak ditemukan. Cek lagi ID atau daftar baru.
            </p>
            <p className="text-sm text-slate-600">
              Pastikan penulisan kode MKW, NIK 16 digit, atau awalan nama usaha sudah benar.
            </p>
            <Link href="/daftar" className="inline-block">
              <Button>Daftar UMKM Baru</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="space-y-5">
        {results.map((item) => {
          const meta = STATUS_UMKM_META[item.status];
          return (
            <Card key={item.kode_umkm} className="overflow-hidden">
              <CardHeader className="bg-slate-50/70 border-b border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-cyan-700">
                      {item.kode_umkm}
                    </p>
                    <CardTitle className="text-lg md:text-xl mt-0.5">
                      {item.nama_usaha}
                    </CardTitle>
                  </div>
                  <span
                    className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="p-5 md:p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">Pemilik &amp; NIK</p>
                    <p className="font-medium text-slate-900">
                      {item.nama_pemilik} ({item.nik_masked})
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">Jenis &amp; Distrik</p>
                    <p className="font-medium text-slate-900 flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-cyan-700" />
                      {item.jenis_usaha} •
                      <MapPin className="h-3.5 w-3.5 text-cyan-700" />
                      {item.distrik}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">Nomor Induk Berusaha (NIB)</p>
                    <p className="font-mono font-semibold text-slate-900">
                      {item.nib ? item.nib : "Belum tercatat / dalam proses"}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">Terakhir Diperbarui</p>
                    <p className="text-slate-700">
                      {formatTanggalId(item.updated_at || item.created_at)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900 mb-4">
                    Riwayat Status Verifikasi
                  </h3>
                  <StatusTimeline
                    status={item.status}
                    alasan={item.alasan_penolakan}
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  {(item.status === "BUTUH_PERBAIKAN" ||
                    item.status === "MENUNGGU_VERIFIKASI") && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openEdit(item)}
                    >
                      <Edit3 className="h-4 w-4" />
                      Perbaiki Data
                    </Button>
                  )}

                  {item.status === "TERVERIFIKASI" && (
                    <Link href={`/katalog/${item.kode_umkm}`}>
                      <Button>Lihat di Katalog UMKM</Button>
                    </Link>
                  )}

                  <a
                    href={buildWaLink(
                      null,
                      `Halo Admin DKUKM Manokwari, saya ingin menanyakan status pendaftaran UMKM ${item.kode_umkm} (${item.nama_usaha}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="secondary">
                      <MessageCircle className="h-4 w-4" />
                      Hubungi Admin via WhatsApp
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editingItem && (
        <Card className="border-cyan-300 shadow-md">
          <CardHeader>
            <CardTitle>
              Perbaiki Data Usaha ({editingItem.kode_umkm})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {editError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {editError}
              </div>
            )}
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
                <Label htmlFor="nik-confirm">
                  Konfirmasi 16 Digit NIK Pemilik <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="nik-confirm"
                  required
                  maxLength={16}
                  inputMode="numeric"
                  value={nikConfirm}
                  onChange={(e) => setNikConfirm(e.target.value)}
                  placeholder="Masukkan ulang 16 digit NIK sesuai pendaftaran awal"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-nama-usaha">Nama Usaha</Label>
                  <Input
                    id="edit-nama-usaha"
                    required
                    value={editValues.nama_usaha}
                    onChange={(e) =>
                      setEditValues({ ...editValues, nama_usaha: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-nama-pemilik">Nama Pemilik</Label>
                  <Input
                    id="edit-nama-pemilik"
                    required
                    value={editValues.nama_pemilik}
                    onChange={(e) =>
                      setEditValues({ ...editValues, nama_pemilik: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-jenis">Jenis Usaha</Label>
                  <Select
                    id="edit-jenis"
                    value={editValues.jenis_usaha}
                    onChange={(e) =>
                      setEditValues({ ...editValues, jenis_usaha: e.target.value })
                    }
                  >
                    {JENIS_USAHA_LIST.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-distrik">Distrik</Label>
                  <Select
                    id="edit-distrik"
                    value={editValues.distrik}
                    onChange={(e) =>
                      setEditValues({ ...editValues, distrik: e.target.value })
                    }
                  >
                    {DISTRIK_LIST.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-hp">No. HP / WhatsApp</Label>
                  <Input
                    id="edit-hp"
                    required
                    value={editValues.no_hp}
                    onChange={(e) =>
                      setEditValues({ ...editValues, no_hp: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-nib">NIB (Opsional, 13 digit)</Label>
                  <Input
                    id="edit-nib"
                    value={editValues.nib}
                    onChange={(e) =>
                      setEditValues({ ...editValues, nib: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit-alamat">Alamat</Label>
                <Input
                  id="edit-alamat"
                  required
                  value={editValues.alamat}
                  onChange={(e) =>
                    setEditValues({ ...editValues, alamat: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="edit-ktp">Unggah Ulang Foto KTP (Opsional)</Label>
                <Input
                  id="edit-ktp"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const { dataUrl, sizeKb } = await compressImageToDataUrl(file);
                      setEditKtpDataUrl(dataUrl);
                      setEditKtpLabel(`${file.name} (${sizeKb} KB)`);
                      setEditError("");
                    } catch (err) {
                      setEditError(
                        err instanceof Error ? err.message : "Gagal memproses foto KTP."
                      );
                    }
                  }}
                />
                {editKtpLabel && (
                  <p className="text-xs text-green-700 mt-1">Siap dikirim: {editKtpLabel}</p>
                )}
              </div>

              <div>
                <Label htmlFor="edit-foto-usaha">
                  Unggah Foto Produk / Tempat Usaha Baru (Opsional)
                </Label>
                <Input
                  id="edit-foto-usaha"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const { dataUrl, sizeKb } = await compressImageToDataUrl(file);
                      setEditUsahaUrl(dataUrl);
                      setEditUsahaLabel(`${file.name} (${sizeKb} KB)`);
                      setEditError("");
                    } catch (err) {
                      setEditError(
                        err instanceof Error
                          ? err.message
                          : "Gagal memproses foto produk/usaha."
                      );
                    }
                  }}
                />
                {editUsahaLabel && (
                  <p className="text-xs text-green-700 mt-1">
                    Siap dikirim: {editUsahaLabel}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="edit-deskripsi">Deskripsi</Label>
                <Textarea
                  id="edit-deskripsi"
                  value={editValues.deskripsi}
                  onChange={(e) =>
                    setEditValues({ ...editValues, deskripsi: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Menyimpan..." : "Simpan & Ajukan Ulang"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingItem(null)}
                >
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function CekStatusPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
          Memuat halaman cek status...
        </div>
      }
    >
      <CekStatusContent />
    </React.Suspense>
  );
}
