"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowLeft } from "lucide-react";
import { auth, isFirebaseClientConfigured } from "@/lib/firebase-client";
import { useAuth } from "@/components/Providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/admin";
  const { adminProfile, setAdminProfileDirect } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!submitting && adminProfile) {
      router.replace(redirectTo);
    }
  }, [adminProfile, redirectTo, router, submitting]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isFirebaseClientConfigured || !auth) {
      setError(
        "Layanan autentikasi belum siap. Hubungi pengelola sistem DKUKM."
      );
      return;
    }

    setSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken(true);

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const data = await res.json();
      if (!res.ok) {
        await signOut(auth);
        setError(data.error || "Akun ini tidak memiliki akses Admin DKUKM.");
        setSubmitting(false);
        return;
      }

      setAdminProfileDirect({
        uid: data.admin.uid,
        email: data.admin.email,
        nama: data.admin.nama,
        role: data.admin.role,
        aktif: true,
        created_at: "",
      });
      window.location.assign(redirectTo);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setError("Email atau kata sandi salah. Periksa kembali akun Anda.");
      } else if (code === "auth/too-many-requests") {
        setError("Terlalu banyak percobaan login gagal. Coba beberapa menit lagi.");
      } else {
        setError("Gagal masuk. Pastikan koneksi internet aktif dan coba kembali.");
      }
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-cyan-50/70 via-slate-50 to-green-50/70">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-cyan-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <Card className="border-slate-200 shadow-md">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-cyan-700 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-heading">
              Masuk Dashboard Admin DKUKM
            </CardTitle>
            <CardDescription>
              Khusus petugas resmi Dinas Koperasi dan UKM Kabupaten Manokwari
              (Super Admin, Admin Verifikator, &amp; Staf Pengaduan).
            </CardDescription>
          </CardHeader>

          <CardContent>
            {!isFirebaseClientConfigured && (
              <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <strong>Informasi Sistem:</strong> Layanan login admin sedang dalam
                penyiapan konfigurasi oleh pengelola sistem.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs md:text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">Email Dinas / Admin</Label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@manokwarikab.go.id"
                    className="pl-9"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="password">Kata Sandi</Label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="pl-9"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Memverifikasi..." : "Masuk ke Dashboard"}
              </Button>
            </form>

            <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1.5">
              <p className="font-semibold text-slate-800">
                Multi-Role Akun Admin yang Didukung:
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  <strong>Super Admin</strong> (<code className="font-mono">superadmin@manokwarikab.go.id</code>):
                  Akses penuh + Kelola Akun Admin + Audit Log + Seed/Hapus Contoh.
                </li>
                <li>
                  <strong>Admin Verifikator</strong> (<code className="font-mono">admin@manokwarikab.go.id</code>):
                  Verifikasi/Tolak UMKM, Balas Pengaduan, Kelola Koperasi &amp; Export Excel.
                </li>
                <li>
                  <strong>Petugas Layanan</strong> (<code className="font-mono">petugas@manokwarikab.go.id</code>):
                  Tindak lanjut pengaduan &amp; pembaruan koperasi/berita.
                </li>
              </ul>
              <p className="pt-1 text-slate-500">
                Pelaku UMKM?{" "}
                <Link href="/akun" className="text-cyan-700 font-semibold hover:underline">
                  Masuk lewat Portal Akun UMKM
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Memuat halaman login admin...
        </div>
      }
    >
      <AdminLoginContent />
    </React.Suspense>
  );
}
