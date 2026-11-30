"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Store, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { DISTRIK_LIST, JENIS_USAHA_LIST } from "@/lib/constants";
import type { Umkm } from "@/lib/types";
import { UmkmCard } from "@/components/UmkmCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function KatalogPage() {
  const [search, setSearch] = useState("");
  const [distrik, setDistrik] = useState("SEMUA");
  const [jenis, setJenis] = useState("SEMUA");
  const [sort, setSort] = useState<"terbaru" | "nama">("terbaru");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<Umkm[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);

  async function loadCatalog(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        distrik,
        jenis,
        sort,
        page: String(targetPage),
        pageSize: "12",
      });
      const res = await fetch(`/api/umkm?${params.toString()}`);
      const data = await res.json();
      setConfigured(data.configured !== false);
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distrik, jenis, sort, page]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadCatalog(1);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            Data Resmi Terverifikasi DKUKM
          </span>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900">
            Katalog UMKM Kabupaten Manokwari
          </h1>
          <p className="text-sm md:text-base text-slate-600">
            Menampilkan pelaku UMKM yang telah diverifikasi resmi oleh Dinas Koperasi dan
            UKM Kabupaten Manokwari.
          </p>
        </div>

        <Link href="/daftar" className="shrink-0">
          <Button>Daftarkan Usaha Anda</Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 md:p-5">
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
          >
            <div className="sm:col-span-2 relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama usaha, produk, atau kode MKW..."
                className="pl-9"
              />
            </div>

            <Select
              aria-label="Filter Jenis Usaha"
              value={jenis}
              onChange={(e) => {
                setJenis(e.target.value);
                setPage(1);
              }}
            >
              <option value="SEMUA">Semua Jenis Usaha</option>
              {JENIS_USAHA_LIST.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter Distrik"
              value={distrik}
              onChange={(e) => {
                setDistrik(e.target.value);
                setPage(1);
              }}
            >
              <option value="SEMUA">Semua Distrik (9)</option>
              {DISTRIK_LIST.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>

            <div className="flex gap-2">
              <Select
                aria-label="Urutkan"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as "terbaru" | "nama");
                  setPage(1);
                }}
              >
                <option value="terbaru">Terbaru</option>
                <option value="nama">Nama A-Z</option>
              </Select>
              <Button type="submit" className="shrink-0">
                Cari
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {!configured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Katalog sedang dalam proses sinkronisasi data. Silakan muat ulang beberapa saat lagi.
        </div>
      )}

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-cyan-700" />
          <p className="text-sm">Memuat Katalog UMKM Manokwari...</p>
        </div>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-10 text-center space-y-3">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
              <Store className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Belum ada UMKM terverifikasi — Jadilah yang pertama
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Belum ada UMKM terverifikasi yang sesuai pencarian Anda, atau belum ada
              pengajuan yang diverifikasi admin.
            </p>
            <div className="pt-2">
              <Link href="/daftar">
                <Button>Daftar UMKM Sekarang</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs md:text-sm text-slate-600">
            <p>
              Menampilkan <strong>{items.length}</strong> dari <strong>{total}</strong> UMKM
              terverifikasi
            </p>
            <p>
              Halaman {page} dari {totalPages}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {items.map((u) => (
              <UmkmCard key={u.kode_umkm} umkm={u} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </Button>
              <span className="text-sm font-medium text-slate-700">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
