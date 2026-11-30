"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import {
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  RefreshCw,
  LogOut,
  Database,
  Building2,
  MessageSquareWarning,
  BarChart3,
  Newspaper,
  Users,
  Plus,
  Loader2,
  Search,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { auth } from "@/lib/firebase-client";
import { useAuth } from "@/components/Providers";
import {
  DISTRIK_LIST,
  STATUS_PENGADUAN_LIST,
  STATUS_PENGADUAN_META,
  STATUS_UMKM_LIST,
  STATUS_UMKM_META,
} from "@/lib/constants";
import type {
  AdminUser,
  AuditLog,
  BeritaAgenda,
  Koperasi,
  Pengaduan,
  PortalStats,
  Umkm,
} from "@/lib/types";
import { formatTanggalId } from "@/lib/utils";
import { ExportButtons } from "@/components/ExportButtons";
import { AdminCharts } from "@/components/AdminCharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AdminTab =
  | "umkm"
  | "pengaduan"
  | "koperasi"
  | "grafik"
  | "berita"
  | "akun_audit";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, adminProfile, loading: authLoading, refreshProfile } = useAuth();

  const [tab, setTab] = useState<AdminTab>("umkm");
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [stats, setStats] = useState<PortalStats | null>(null);
  const [umkmList, setUmkmList] = useState<Umkm[]>([]);
  const [pengaduanList, setPengaduanList] = useState<Pengaduan[]>([]);
  const [koperasiList, setKoperasiList] = useState<Koperasi[]>([]);
  const [beritaList, setBeritaList] = useState<BeritaAgenda[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);

  // Filters
  const [umkmSearch, setUmkmSearch] = useState("");
  const [umkmStatusFilter, setUmkmStatusFilter] = useState("SEMUA");
  const [aduStatusFilter, setAduStatusFilter] = useState("SEMUA");

  // Modals
  const [detailUmkm, setDetailUmkm] = useState<Umkm | null>(null);
  const [detailKtpDataUrl, setDetailKtpDataUrl] = useState<string | null>(null);
  const [loadingKtp, setLoadingKtp] = useState(false);
  const [rejectModalUmkm, setRejectModalUmkm] = useState<Umkm | null>(null);
  const [rejectStatus, setRejectStatus] = useState<"BUTUH_PERBAIKAN" | "DITOLAK">(
    "BUTUH_PERBAIKAN"
  );
  const [rejectReason, setRejectReason] = useState("");

  const [replyAduan, setReplyAduan] = useState<Pengaduan | null>(null);
  const [replyStatus, setReplyStatus] = useState<"BARU" | "DIPROSES" | "SELESAI">(
    "SELESAI"
  );
  const [replyText, setReplyText] = useState("");

  const [kopModalOpen, setKopModalOpen] = useState(false);
  const [editingKop, setEditingKop] = useState<Koperasi | null>(null);
  const [kopForm, setKopForm] = useState({
    nama_koperasi: "",
    nomor_badan_hukum: "",
    ketua: "",
    jumlah_anggota: 0,
    distrik: DISTRIK_LIST[0] as string,
    alamat: "",
    status: "AKTIF" as "AKTIF" | "NONAKTIF",
  });

  const [beritaForm, setBeritaForm] = useState({
    judul: "",
    ringkasan: "",
    isi: "",
    tipe: "BERITA" as "BERITA" | "AGENDA" | "PENGUMUMAN",
    tanggal_kegiatan: "",
    lokasi: "",
  });

  const [newAdminForm, setNewAdminForm] = useState({
    email: "",
    nama: "",
    password: "",
    role: "admin" as "super_admin" | "admin" | "petugas",
  });

  const authHeaders = useCallback(async () => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (user) {
      const token = await user.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, [user]);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/overview", { headers });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          await fetch("/api/auth/session", { method: "DELETE" });
          router.replace("/admin/login");
          return;
        }
        setBanner({ type: "err", text: data.error || "Gagal memuat data admin." });
      } else {
        setStats(data.stats);
        setUmkmList(data.umkmList || []);
        setPengaduanList(data.pengaduanList || []);
        setKoperasiList(data.koperasiList || []);
        setBeritaList(data.beritaList || []);
        setAuditLogs(data.auditLogs || []);
        setAdminUsers(data.adminUsers || []);
      }
    } catch {
      setBanner({ type: "err", text: "Kesalahan jaringan saat memuat dashboard." });
    } finally {
      setLoading(false);
    }
  }, [authHeaders, router]);

  useEffect(() => {
    if (!authLoading) {
      if (!adminProfile) {
        router.replace("/admin/login");
      } else {
        fetchOverview();
      }
    }
  }, [adminProfile, authLoading, fetchOverview, router]);

  const filteredUmkm = useMemo(() => {
    const q = umkmSearch.trim().toLowerCase();
    return umkmList.filter((u) => {
      if (umkmStatusFilter !== "SEMUA" && u.status !== umkmStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        u.kode_umkm.toLowerCase().includes(q) ||
        u.nama_usaha.toLowerCase().includes(q) ||
        u.nama_pemilik.toLowerCase().includes(q) ||
        u.distrik.toLowerCase().includes(q) ||
        (u.nik || "").includes(q)
      );
    });
  }, [umkmList, umkmSearch, umkmStatusFilter]);

  const filteredPengaduan = useMemo(() => {
    return pengaduanList.filter(
      (p) => aduStatusFilter === "SEMUA" || p.status === aduStatusFilter
    );
  }, [pengaduanList, aduStatusFilter]);

  async function handleSeedSample() {
    setBusyAction(true);
    setBanner(null);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/seed", { method: "POST", headers });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({ type: "ok", text: data.message });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteAllSample() {
    if (!confirm("Hapus seluruh data berlabel Data Contoh dari sistem?")) return;
    setBusyAction(true);
    setBanner(null);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/seed", { method: "DELETE", headers });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({ type: "ok", text: data.message });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleVerifyUmkm(kode: string) {
    setBusyAction(true);
    setBanner(null);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/umkm", {
        method: "PATCH",
        headers,
        body: JSON.stringify({ kode_umkm: kode, status: "TERVERIFIKASI" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({ type: "ok", text: `UMKM ${kode} berhasil diverifikasi & tayang di Katalog.` });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRejectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectModalUmkm) return;
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/umkm", {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          kode_umkm: rejectModalUmkm.kode_umkm,
          status: rejectStatus,
          alasan_penolakan: rejectReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({
          type: "ok",
          text: `Status ${rejectModalUmkm.kode_umkm} diubah menjadi ${rejectStatus}.`,
        });
        setRejectModalUmkm(null);
        setRejectReason("");
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteUmkm(kode: string) {
    if (!confirm(`Yakin ingin menghapus data UMKM ${kode}?`)) return;
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/admin/umkm?kode=${encodeURIComponent(kode)}`, {
        method: "DELETE",
        headers,
      });
      if (res.ok) {
        setBanner({ type: "ok", text: `Data ${kode} dihapus.` });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleReplyAduan(e: React.FormEvent) {
    e.preventDefault();
    if (!replyAduan) return;
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/pengaduan", {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          kode_aduan: replyAduan.kode_aduan,
          status: replyStatus,
          balasan_admin: replyText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({
          type: "ok",
          text: `Balasan untuk ${replyAduan.kode_aduan} disimpan.`,
        });
        setReplyAduan(null);
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSaveKoperasi(e: React.FormEvent) {
    e.preventDefault();
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const method = editingKop ? "PATCH" : "POST";
      const payload = editingKop ? { ...kopForm, id: editingKop.id } : kopForm;
      const res = await fetch("/api/admin/koperasi", {
        method,
        headers,
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({
          type: "ok",
          text: editingKop ? "Data koperasi diperbarui." : "Koperasi baru ditambahkan.",
        });
        setKopModalOpen(false);
        setEditingKop(null);
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteKoperasi(id: string) {
    if (!confirm("Hapus data koperasi ini?")) return;
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/admin/koperasi?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers,
      });
      if (res.ok) {
        setBanner({ type: "ok", text: "Data koperasi dihapus." });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleAddBerita(e: React.FormEvent) {
    e.preventDefault();
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/berita", {
        method: "POST",
        headers,
        body: JSON.stringify({ ...beritaForm, published: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({ type: "ok", text: "Berita/Agenda dipublikasikan." });
        setBeritaForm({
          judul: "",
          ringkasan: "",
          isi: "",
          tipe: "BERITA",
          tanggal_kegiatan: "",
          lokasi: "",
        });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteBerita(id: string) {
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      await fetch(`/api/admin/berita?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers,
      });
      await fetchOverview();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers,
        body: JSON.stringify(newAdminForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error });
      } else {
        setBanner({ type: "ok", text: `Akun admin ${newAdminForm.email} berhasil dibuat.` });
        setNewAdminForm({ email: "", nama: "", password: "", role: "admin" });
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleToggleAdminAktif(uid: string, aktif: boolean) {
    setBusyAction(true);
    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers,
        body: JSON.stringify({ uid, aktif }),
      });
      if (res.ok) {
        await fetchOverview();
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleLogout() {
    if (auth) await signOut(auth);
    await fetch("/api/auth/session", { method: "DELETE" });
    await refreshProfile();
    router.replace("/admin/login");
  }

  async function openDetailUmkm(item: Umkm) {
    setDetailUmkm(item);
    setDetailKtpDataUrl(item.foto_ktp_url || null);
    if (!item.foto_ktp_url && item.has_ktp) {
      setLoadingKtp(true);
      try {
        const headers = await authHeaders();
        const res = await fetch(
          `/api/admin/umkm/dokumen?kode=${encodeURIComponent(item.kode_umkm)}`,
          { headers }
        );
        if (res.ok) {
          const data = await res.json();
          setDetailKtpDataUrl(data.dataUrl || null);
        }
      } finally {
        setLoadingKtp(false);
      }
    }
  }

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-700" />
        <p className="text-sm">Memuat Dashboard Admin DKUKM Manokwari...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-cyan-700" />
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-100 text-cyan-800 uppercase">
              {adminProfile?.role || "admin"}
            </span>
          </div>
          <h1 className="font-heading text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
            Dashboard Admin DKUKM Manokwari
          </h1>
          <p className="text-xs md:text-sm text-slate-500">
            Masuk sebagai <strong>{adminProfile?.nama}</strong> ({adminProfile?.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchOverview} disabled={busyAction}>
            <RefreshCw className="h-4 w-4" />
            Muat Ulang
          </Button>
          <Button variant="outline" size="sm" onClick={handleSeedSample} disabled={busyAction}>
            <Database className="h-4 w-4 text-cyan-700" />
            Isi 12 Data Contoh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDeleteAllSample}
            disabled={busyAction}
            className="text-red-700 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Hapus Data Contoh
          </Button>
          <Button variant="destructive" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </div>

      {banner && (
        <div
          className={`rounded-xl border p-3.5 text-sm ${
            banner.type === "ok"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Total UMKM</p>
            <p className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
              {stats?.totalUmkm ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50/40">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-amber-800 font-medium">Menunggu Verifikasi</p>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                Antrean
              </span>
            </div>
            <p className="text-2xl md:text-3xl font-extrabold text-amber-800 mt-1">
              {stats?.umkmMenunggu ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50/40">
          <CardContent className="p-4">
            <p className="text-xs text-green-800 font-medium">Terverifikasi</p>
            <p className="text-2xl md:text-3xl font-extrabold text-green-700 mt-1">
              {stats?.umkmTerverifikasi ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Pengaduan Baru</p>
            <p className="text-2xl md:text-3xl font-extrabold text-cyan-700 mt-1">
              {stats?.pengaduanBaru ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Koperasi Terdata</p>
            <p className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
              {stats?.totalKoperasi ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "umkm", label: `UMKM (${umkmList.length})`, icon: CheckCircle2 },
          { id: "pengaduan", label: `Pengaduan (${pengaduanList.length})`, icon: MessageSquareWarning },
          { id: "koperasi", label: `Koperasi (${koperasiList.length})`, icon: Building2 },
          { id: "grafik", label: "Grafik Recharts", icon: BarChart3 },
          { id: "berita", label: `Berita & Agenda (${beritaList.length})`, icon: Newspaper },
          { id: "akun_audit", label: "Akun Admin & Audit Log", icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold transition min-h-[40px] ${
                active
                  ? "bg-cyan-700 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: UMKM */}
      {tab === "umkm" && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
                <Input
                  value={umkmSearch}
                  onChange={(e) => setUmkmSearch(e.target.value)}
                  placeholder="Cari kode MKW, nama usaha, pemilik, distrik, atau NIK..."
                  className="pl-9"
                />
              </div>
              <Select
                value={umkmStatusFilter}
                onChange={(e) => setUmkmStatusFilter(e.target.value)}
                className="sm:w-56"
              >
                <option value="SEMUA">Semua Status</option>
                {STATUS_UMKM_LIST.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_UMKM_META[s].label}
                  </option>
                ))}
              </Select>
            </div>
            <ExportButtons rows={filteredUmkm} disabled={busyAction} />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Usaha &amp; Pemilik</TableHead>
                <TableHead>Distrik &amp; Jenis</TableHead>
                <TableHead>NIB</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUmkm.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    Tidak ada data UMKM sesuai filter. Klik &quot;Isi 12 Data Contoh&quot; atau
                    tunggu pendaftaran warga.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUmkm.map((u) => {
                  const meta = STATUS_UMKM_META[u.status];
                  return (
                    <TableRow key={u.kode_umkm}>
                      <TableCell className="font-mono text-xs font-bold text-cyan-800 whitespace-nowrap">
                        {u.kode_umkm}
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-slate-900">{u.nama_usaha}</p>
                        <p className="text-xs text-slate-500">
                          {u.nama_pemilik} • {u.no_hp}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">
                        <p className="font-medium text-slate-800">{u.distrik}</p>
                        <p className="text-slate-500">{u.jenis_usaha}</p>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {u.nib || "-"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {u.status !== "TERVERIFIKASI" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={busyAction}
                              onClick={() => handleVerifyUmkm(u.kode_umkm)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Verifikasi
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyAction}
                            onClick={() => {
                              setRejectModalUmkm(u);
                              setRejectStatus("BUTUH_PERBAIKAN");
                              setRejectReason(u.alasan_penolakan || "");
                            }}
                          >
                            <XCircle className="h-3.5 w-3.5 text-red-600" />
                            Tolak
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openDetailUmkm(u)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:bg-red-50"
                            disabled={busyAction}
                            onClick={() => handleDeleteUmkm(u.kode_umkm)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* TAB 2: PENGADUAN */}
      {tab === "pengaduan" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-sm font-semibold text-slate-800">
              Daftar Pengaduan Satu Pintu
            </p>
            <Select
              value={aduStatusFilter}
              onChange={(e) => setAduStatusFilter(e.target.value)}
              className="w-48"
            >
              <option value="SEMUA">Semua Status</option>
              {STATUS_PENGADUAN_LIST.map((s) => (
                <option key={s} value={s}>
                  {STATUS_PENGADUAN_META[s].label}
                </option>
              ))}
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Pelapor</TableHead>
                <TableHead>Kategori &amp; Judul</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPengaduan.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                    Belum ada pengaduan masuk.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPengaduan.map((p) => (
                  <TableRow key={p.kode_aduan}>
                    <TableCell className="font-mono text-xs font-bold text-cyan-800">
                      {p.kode_aduan}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-slate-900">{p.nama_pelapor}</p>
                      <p className="text-xs text-slate-500">{p.no_hp}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs text-cyan-700 font-semibold">{p.kategori}</p>
                      <p className="font-medium text-slate-900">{p.judul}</p>
                      {p.balasan_admin && (
                        <p className="text-xs text-green-700 mt-1 line-clamp-1">
                          Balasan: {p.balasan_admin}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          STATUS_PENGADUAN_META[p.status].badgeClass
                        }`}
                      >
                        {STATUS_PENGADUAN_META[p.status].label}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => {
                          setReplyAduan(p);
                          setReplyStatus(p.status === "BARU" ? "DIPROSES" : p.status);
                          setReplyText(p.balasan_admin || "");
                        }}
                      >
                        Balas / Proses
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* TAB 3: KOPERASI CRUD */}
      {tab === "koperasi" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4">
            <div>
              <h2 className="font-semibold text-slate-900">Data Koperasi Manokwari</h2>
              <p className="text-xs text-slate-500">
                Data ini langsung ditampilkan pada statistik Beranda &amp; halaman Profil.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditingKop(null);
                setKopForm({
                  nama_koperasi: "",
                  nomor_badan_hukum: "",
                  ketua: "",
                  jumlah_anggota: 0,
                  distrik: DISTRIK_LIST[0],
                  alamat: "",
                  status: "AKTIF",
                });
                setKopModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Koperasi
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Koperasi</TableHead>
                <TableHead>Ketua</TableHead>
                <TableHead>Anggota</TableHead>
                <TableHead>Distrik</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {koperasiList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    Belum ada data koperasi.
                  </TableCell>
                </TableRow>
              ) : (
                koperasiList.map((k) => (
                  <TableRow key={k.id}>
                    <TableCell>
                      <p className="font-semibold text-slate-900">{k.nama_koperasi}</p>
                      <p className="text-xs text-slate-500">
                        {k.nomor_badan_hukum || k.alamat}
                      </p>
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
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingKop(k);
                            setKopForm({
                              nama_koperasi: k.nama_koperasi,
                              nomor_badan_hukum: k.nomor_badan_hukum || "",
                              ketua: k.ketua,
                              jumlah_anggota: k.jumlah_anggota,
                              distrik: k.distrik,
                              alamat: k.alamat,
                              status: k.status,
                            });
                            setKopModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600"
                          onClick={() => handleDeleteKoperasi(k.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* TAB 4: GRAFIK */}
      {tab === "grafik" && <AdminCharts umkmList={umkmList} />}

      {/* TAB 5: BERITA & AGENDA */}
      {tab === "berita" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Tambah Berita / Agenda Dinas</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddBerita} className="space-y-3">
                <div>
                  <Label>Jenis Informasi</Label>
                  <Select
                    value={beritaForm.tipe}
                    onChange={(e) =>
                      setBeritaForm({
                        ...beritaForm,
                        tipe: e.target.value as "BERITA" | "AGENDA" | "PENGUMUMAN",
                      })
                    }
                  >
                    <option value="BERITA">Berita</option>
                    <option value="AGENDA">Agenda Dinas</option>
                    <option value="PENGUMUMAN">Pengumuman</option>
                  </Select>
                </div>
                <div>
                  <Label>Judul</Label>
                  <Input
                    required
                    value={beritaForm.judul}
                    onChange={(e) =>
                      setBeritaForm({ ...beritaForm, judul: e.target.value })
                    }
                    placeholder="Judul berita atau kegiatan..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Tanggal Kegiatan</Label>
                    <Input
                      value={beritaForm.tanggal_kegiatan}
                      onChange={(e) =>
                        setBeritaForm({
                          ...beritaForm,
                          tanggal_kegiatan: e.target.value,
                        })
                      }
                      placeholder="10 Desember 2026"
                    />
                  </div>
                  <div>
                    <Label>Lokasi</Label>
                    <Input
                      value={beritaForm.lokasi}
                      onChange={(e) =>
                        setBeritaForm({ ...beritaForm, lokasi: e.target.value })
                      }
                      placeholder="Aula DKUKM Sanggeng"
                    />
                  </div>
                </div>
                <div>
                  <Label>Ringkasan Singkat</Label>
                  <Input
                    required
                    value={beritaForm.ringkasan}
                    onChange={(e) =>
                      setBeritaForm({ ...beritaForm, ringkasan: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Isi Lengkap</Label>
                  <Textarea
                    required
                    value={beritaForm.isi}
                    onChange={(e) =>
                      setBeritaForm({ ...beritaForm, isi: e.target.value })
                    }
                  />
                </div>
                <Button type="submit" disabled={busyAction}>
                  Publikasikan ke Beranda
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daftar Berita &amp; Agenda Aktif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {beritaList.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada berita/agenda.</p>
              ) : (
                beritaList.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="text-[11px] font-bold text-cyan-700">
                        {b.tipe} {b.tanggal_kegiatan ? `• ${b.tanggal_kegiatan}` : ""}
                      </span>
                      <p className="font-semibold text-slate-900 text-sm">{b.judul}</p>
                      <p className="text-xs text-slate-600 mt-1">{b.ringkasan}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600 shrink-0"
                      onClick={() => handleDeleteBerita(b.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 6: MULTI-ROLE ADMIN & AUDIT LOG */}
      {tab === "akun_audit" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Kelola Akun Admin / Petugas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {adminProfile?.role !== "super_admin" ? (
                <p className="text-sm text-slate-600">
                  Anda masuk sebagai <strong>{adminProfile?.role}</strong>. Penambahan
                  atau penonaktifan akun admin hanya tersedia untuk{" "}
                  <strong>super_admin</strong>.
                </p>
              ) : (
                <>
                  <form onSubmit={handleCreateAdmin} className="space-y-3 border-b border-slate-200 pb-5">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Tambah Akun Staf Baru
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        type="email"
                        required
                        placeholder="Email dinas (@manokwarikab.go.id)"
                        value={newAdminForm.email}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, email: e.target.value })
                        }
                      />
                      <Input
                        required
                        placeholder="Nama lengkap staf"
                        value={newAdminForm.nama}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, nama: e.target.value })
                        }
                      />
                      <Input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Kata sandi (min 6 karakter)"
                        value={newAdminForm.password}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, password: e.target.value })
                        }
                      />
                      <Select
                        value={newAdminForm.role}
                        onChange={(e) =>
                          setNewAdminForm({
                            ...newAdminForm,
                            role: e.target.value as "super_admin" | "admin" | "petugas",
                          })
                        }
                      >
                        <option value="admin">Admin Verifikator</option>
                        <option value="petugas">Petugas Layanan</option>
                        <option value="super_admin">Super Admin</option>
                      </Select>
                    </div>
                    <Button type="submit" size="sm" disabled={busyAction}>
                      <Plus className="h-4 w-4" />
                      Simpan Akun Admin
                    </Button>
                  </form>

                  <div className="space-y-2.5">
                    {adminUsers.map((a) => (
                      <div
                        key={a.uid}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {a.nama}{" "}
                            <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] bg-cyan-100 text-cyan-800">
                              {a.role}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">{a.email}</p>
                        </div>
                        {a.uid !== adminProfile.uid && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleAdminAktif(a.uid, !a.aktif)}
                          >
                            {a.aktif ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit Log Aktivitas (IT Governance)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 max-h-[460px] overflow-y-auto">
              {auditLogs.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada catatan aktivitas admin.</p>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-cyan-800">
                        {log.action}
                      </span>
                      <span className="text-slate-400">
                        {formatTanggalId(log.created_at)}
                      </span>
                    </div>
                    <p className="text-slate-700">{log.detail}</p>
                    <p className="text-slate-500">
                      Oleh: {log.actor_email} ({log.actor_role}) • Target: {log.target_id}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODAL: DETAIL UMKM */}
      <Dialog open={Boolean(detailUmkm)} onOpenChange={() => setDetailUmkm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Detail UMKM — {detailUmkm?.kode_umkm}
            </DialogTitle>
            <DialogDescription>
              Informasi lengkap pengajuan pelaku UMKM (akses khusus admin).
            </DialogDescription>
          </DialogHeader>
          {detailUmkm && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">Nama Usaha</p>
                  <p className="font-semibold">{detailUmkm.nama_usaha}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Pemilik</p>
                  <p className="font-semibold">{detailUmkm.nama_pemilik}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">NIK (Akses Admin)</p>
                  <p className="font-mono">{detailUmkm.nik}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">No. HP / WA</p>
                  <p>{detailUmkm.no_hp}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Jenis &amp; Distrik</p>
                  <p>
                    {detailUmkm.jenis_usaha} • {detailUmkm.distrik}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">NIB</p>
                  <p className="font-mono">{detailUmkm.nib || "-"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500">Alamat</p>
                <p>{detailUmkm.alamat}</p>
              </div>
              {detailUmkm.deskripsi && (
                <div>
                  <p className="text-xs text-slate-500">Deskripsi</p>
                  <p>{detailUmkm.deskripsi}</p>
                </div>
              )}
              {detailUmkm.foto_usaha_url && (
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500">Foto Produk / Tempat Usaha</p>
                  <img
                    src={detailUmkm.foto_usaha_url}
                    alt={`Foto ${detailUmkm.nama_usaha}`}
                    className="w-full max-h-48 object-cover rounded-xl border border-slate-200"
                    data-lite-hide="false"
                  />
                </div>
              )}
              {loadingKtp ? (
                <p className="text-xs text-slate-500">Memuat dokumen KTP...</p>
              ) : detailKtpDataUrl ? (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">Dokumen KTP (Terkompresi Aman)</p>
                  {detailKtpDataUrl.startsWith("data:image/") ? (
                    <img
                      src={detailKtpDataUrl}
                      alt={`KTP ${detailUmkm.nama_pemilik}`}
                      className="w-full max-h-60 object-contain rounded-xl border border-slate-200 bg-slate-50"
                      data-lite-hide="false"
                    />
                  ) : (
                    <a
                      href={detailKtpDataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-cyan-700 font-semibold hover:underline"
                    >
                      Buka File KTP <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Pelaku usaha belum mengunggah foto KTP.
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL: TOLAK / BUTUH PERBAIKAN */}
      <Dialog
        open={Boolean(rejectModalUmkm)}
        onOpenChange={() => setRejectModalUmkm(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Catatan Verifikasi — {rejectModalUmkm?.kode_umkm}
            </DialogTitle>
            <DialogDescription>
              Pilih status dan tulis alasan yang akan tampil di halaman Cek Status warga.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div>
              <Label>Status Pengajuan</Label>
              <Select
                value={rejectStatus}
                onChange={(e) =>
                  setRejectStatus(e.target.value as "BUTUH_PERBAIKAN" | "DITOLAK")
                }
              >
                <option value="BUTUH_PERBAIKAN">Butuh Perbaikan (Warga bisa edit)</option>
                <option value="DITOLAK">Ditolak</option>
              </Select>
            </div>
            <div>
              <Label>Alasan / Catatan Admin</Label>
              <Textarea
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Contoh: Foto KTP kurang jelas, mohon unggah ulang yang terang."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectModalUmkm(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="destructive" disabled={busyAction}>
                Simpan Catatan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL: BALAS PENGADUAN */}
      <Dialog open={Boolean(replyAduan)} onOpenChange={() => setReplyAduan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Tindak Lanjut {replyAduan?.kode_aduan}
            </DialogTitle>
            <DialogDescription>{replyAduan?.judul}</DialogDescription>
          </DialogHeader>
          {replyAduan && (
            <form onSubmit={handleReplyAduan} className="space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                <p className="font-semibold mb-1">Isi Laporan Warga:</p>
                <p>{replyAduan.isi}</p>
              </div>
              <div>
                <Label>Status Penanganan</Label>
                <Select
                  value={replyStatus}
                  onChange={(e) =>
                    setReplyStatus(e.target.value as "BARU" | "DIPROSES" | "SELESAI")
                  }
                >
                  <option value="BARU">Baru</option>
                  <option value="DIPROSES">Diproses</option>
                  <option value="SELESAI">Selesai</option>
                </Select>
              </div>
              <div>
                <Label>Balasan Resmi Admin</Label>
                <Textarea
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Tulis tanggapan atau solusi untuk pelapor..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReplyAduan(null)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={busyAction}>
                  Simpan Tanggapan
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL: CRUD KOPERASI */}
      <Dialog open={kopModalOpen} onOpenChange={setKopModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingKop ? "Edit Data Koperasi" : "Tambah Koperasi Baru"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveKoperasi} className="space-y-3">
            <div>
              <Label>Nama Koperasi</Label>
              <Input
                required
                value={kopForm.nama_koperasi}
                onChange={(e) =>
                  setKopForm({ ...kopForm, nama_koperasi: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Nomor Badan Hukum</Label>
                <Input
                  value={kopForm.nomor_badan_hukum}
                  onChange={(e) =>
                    setKopForm({ ...kopForm, nomor_badan_hukum: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Nama Ketua</Label>
                <Input
                  required
                  value={kopForm.ketua}
                  onChange={(e) => setKopForm({ ...kopForm, ketua: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Jumlah Anggota</Label>
                <Input
                  type="number"
                  min={0}
                  required
                  value={kopForm.jumlah_anggota}
                  onChange={(e) =>
                    setKopForm({
                      ...kopForm,
                      jumlah_anggota: Number(e.target.value || 0),
                    })
                  }
                />
              </div>
              <div>
                <Label>Distrik</Label>
                <Select
                  value={kopForm.distrik}
                  onChange={(e) =>
                    setKopForm({ ...kopForm, distrik: e.target.value })
                  }
                >
                  {DISTRIK_LIST.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={kopForm.status}
                  onChange={(e) =>
                    setKopForm({
                      ...kopForm,
                      status: e.target.value as "AKTIF" | "NONAKTIF",
                    })
                  }
                >
                  <option value="AKTIF">AKTIF</option>
                  <option value="NONAKTIF">NONAKTIF</option>
                </Select>
              </div>
            </div>
            <div>
              <Label>Alamat</Label>
              <Input
                required
                value={kopForm.alamat}
                onChange={(e) => setKopForm({ ...kopForm, alamat: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setKopModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={busyAction}>
                Simpan Koperasi
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
