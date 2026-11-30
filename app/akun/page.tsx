"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  UserCircle2,
  LogOut,
  PlusCircle,
  MessageSquareWarning,
  SearchCheck,
  AlertCircle,
} from "lucide-react";
import { auth, db, isFirebaseClientConfigured } from "@/lib/firebase-client";
import { useAuth } from "@/components/Providers";
import { DISTRIK_LIST, STATUS_PENGADUAN_META, STATUS_UMKM_META } from "@/lib/constants";
import type { Pengaduan, Umkm } from "@/lib/types";
import { formatTanggalSingkat } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AkunPelakuUmkmPage() {
  const { user, citizenProfile, adminProfile, loading, refreshProfile } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [noHp, setNoHp] = useState("");
  const [distrik, setDistrik] = useState<string>(DISTRIK_LIST[0]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [myUmkm, setMyUmkm] = useState<Umkm[]>([]);
  const [myPengaduan, setMyPengaduan] = useState<Pengaduan[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    async function loadMine() {
      if (!user) return;
      setLoadingData(true);
      try {
        const token = await user.getIdToken();
        const res = await fetch("/api/akun", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setMyUmkm(data.umkmList || []);
          setMyPengaduan(data.pengaduanList || []);
        }
      } catch {
        // ignore
      } finally {
        setLoadingData(false);
      }
    }
    loadMine();
  }, [user]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isFirebaseClientConfigured || !auth || !db) {
      setError("Layanan akun sedang dalam penyiapan sistem. Silakan coba beberapa saat lagi.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: nama.trim() });
        await setDoc(doc(db, "users", cred.user.uid), {
          email: email.trim(),
          nama: nama.trim(),
          no_hp: noHp.trim(),
          distrik,
          role: "pelaku_umkm",
          created_at: serverTimestamp(),
        });
      }
      await refreshProfile();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/email-already-in-use") {
        setError("Email sudah terdaftar. Silakan pindah ke tab Masuk.");
      } else if (code === "auth/weak-password") {
        setError("Kata sandi minimal 6 karakter.");
      } else if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setError("Email atau kata sandi salah.");
      } else {
        setError("Gagal memproses autentikasi. Periksa koneksi internet dan coba kembali.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    if (!auth) return;
    await signOut(auth);
    await fetch("/api/auth/session", { method: "DELETE" });
    await refreshProfile();
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
        Memuat informasi akun...
      </div>
    );
  }

  if (user) {
    return (
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center border border-cyan-200">
              <UserCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-slate-900">
                {citizenProfile?.nama || adminProfile?.nama || user.displayName || "Akun Pelaku UMKM"}
              </h1>
              <p className="text-xs md:text-sm text-slate-500">
                {user.email} • {adminProfile ? `Role: ${adminProfile.role}` : "Akun Pelaku UMKM"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {adminProfile && (
              <Link href="/admin">
                <Button size="sm">Buka Dashboard Admin</Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Keluar
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/daftar">
            <Button className="w-full justify-start">
              <PlusCircle className="h-4 w-4" />
              Daftarkan UMKM Baru
            </Button>
          </Link>
          <Link href="/cek-status">
            <Button variant="outline" className="w-full justify-start">
              <SearchCheck className="h-4 w-4 text-cyan-700" />
              Cek Status NIB / MKW
            </Button>
          </Link>
          <Link href="/pengaduan">
            <Button variant="outline" className="w-full justify-start">
              <MessageSquareWarning className="h-4 w-4 text-amber-600" />
              Buat Pengaduan Baru
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>UMKM Saya ({myUmkm.length})</CardTitle>
              <CardDescription>
                Usaha yang didaftarkan menggunakan akun ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingData ? (
                <p className="text-sm text-slate-500">Memuat data usaha...</p>
              ) : myUmkm.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada pengajuan UMKM di akun ini.{" "}
                  <Link href="/daftar" className="text-cyan-700 font-semibold hover:underline">
                    Daftar sekarang
                  </Link>
                  .
                </p>
              ) : (
                myUmkm.map((u) => {
                  const meta = STATUS_UMKM_META[u.status];
                  return (
                    <div
                      key={u.kode_umkm}
                      className="rounded-xl border border-slate-200 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono text-cyan-700 font-semibold">
                            {u.kode_umkm}
                          </p>
                          <p className="font-semibold text-slate-900">{u.nama_usaha}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {u.jenis_usaha} • {u.distrik} • {formatTanggalSingkat(u.created_at)}
                      </p>
                      <Link
                        href={`/cek-status?q=${encodeURIComponent(u.kode_umkm)}`}
                        className="inline-block text-xs font-semibold text-cyan-700 hover:underline"
                      >
                        Lihat Timeline &amp; Detail →
                      </Link>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pengaduan Saya ({myPengaduan.length})</CardTitle>
              <CardDescription>
                Riwayat pengaduan dan balasan resmi admin DKUKM.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingData ? (
                <p className="text-sm text-slate-500">Memuat data pengaduan...</p>
              ) : myPengaduan.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada riwayat pengaduan pada akun ini.
                </p>
              ) : (
                myPengaduan.map((p) => {
                  const meta = STATUS_PENGADUAN_META[p.status];
                  return (
                    <div
                      key={p.kode_aduan}
                      className="rounded-xl border border-slate-200 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono text-cyan-700 font-semibold">
                            {p.kode_aduan}
                          </p>
                          <p className="font-semibold text-slate-900">{p.judul}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </div>
                      {p.balasan_admin && (
                        <div className="rounded-lg bg-green-50 border border-green-200 p-2.5 text-xs text-green-900">
                          <strong>Balasan Admin:</strong> {p.balasan_admin}
                        </div>
                      )}
                      <Link
                        href={`/pengaduan/cek?kode=${encodeURIComponent(p.kode_aduan)}`}
                        className="inline-block text-xs font-semibold text-cyan-700 hover:underline"
                      >
                        Lacak Aduan →
                      </Link>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10 md:py-14 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-slate-900">
          Akun Pelaku UMKM Manokwari
        </h1>
        <p className="text-sm text-slate-600">
          Opsional — Anda tetap bisa{" "}
          <Link href="/daftar" className="text-cyan-700 font-semibold hover:underline">
            Daftar UMKM
          </Link>{" "}
          tanpa login, atau masuk untuk memantau semua pengajuan &amp; pengaduan Anda.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-white text-cyan-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === "register"
                  ? "bg-white text-cyan-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Buat Akun Baru
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <Label htmlFor="nama">Nama Lengkap</Label>
                  <Input
                    id="nama"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Mama Ani Wondiwoy"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="noHp">No. HP / WhatsApp</Label>
                    <Input
                      id="noHp"
                      value={noHp}
                      onChange={(e) => setNoHp(e.target.value)}
                      placeholder="081234567890"
                    />
                  </div>
                  <div>
                    <Label htmlFor="distrik">Distrik</Label>
                    <Select
                      id="distrik"
                      value={distrik}
                      onChange={(e) => setDistrik(e.target.value)}
                    >
                      {DISTRIK_LIST.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              </>
            )}

            <div>
              <Label htmlFor="akun-email">Email</Label>
              <Input
                id="akun-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
              />
            </div>

            <div>
              <Label htmlFor="akun-password">Kata Sandi</Label>
              <Input
                id="akun-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting
                ? "Memproses..."
                : mode === "login"
                ? "Masuk ke Akun UMKM"
                : "Daftar Akun Pelaku UMKM"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
