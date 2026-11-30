"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck, UserCircle2 } from "lucide-react";
import { LiteModeToggle } from "@/components/LiteModeToggle";
import { useAuth } from "@/components/Providers";
import { DINAS_INFO } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/daftar", label: "Daftar UMKM" },
  { href: "/cek-status", label: "Cek Status" },
  { href: "/katalog", label: "Katalog" },
  { href: "/pengaduan", label: "Pengaduan" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { adminProfile, citizenProfile } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center shrink-0">
            <img
              src={DINAS_INFO.logoUrl}
              alt="Lambang Kabupaten Manokwari"
              className="h-7 w-7 object-contain"
              data-lite-hide="false"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-heading font-bold text-sm md:text-base text-slate-900 truncate">
              Portal UMKM <span className="text-cyan-700">Satu Pintu</span>
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              Dinas Koperasi &amp; UKM Manokwari
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Menu Utama">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-cyan-50 text-cyan-800 font-semibold"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <LiteModeToggle />
          {citizenProfile && !adminProfile && (
            <Link
              href="/akun"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border border-cyan-200 bg-cyan-50 text-cyan-800 hover:bg-cyan-100 min-h-[40px]"
            >
              <UserCircle2 className="h-4 w-4" />
              <span>Akun Saya</span>
            </Link>
          )}
          <Link
            href={adminProfile ? "/admin" : "/admin/login"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white px-3.5 py-2 text-xs font-semibold shadow-sm min-h-[40px] whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{adminProfile ? "Dashboard Admin" : "Masuk Admin"}</span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <div className="md:hidden">
            <LiteModeToggle />
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="inline-flex items-center justify-center h-10 w-10 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block px-3 py-2.5 rounded-xl text-sm font-medium",
                  active
                    ? "bg-cyan-50 text-cyan-800 font-semibold"
                    : "text-slate-700 hover:bg-slate-100"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
            <Link
              href="/akun"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 min-h-[44px]"
            >
              <UserCircle2 className="h-4 w-4 text-cyan-700" />
              <span>Akun UMKM</span>
            </Link>
            <Link
              href={adminProfile ? "/admin" : "/admin/login"}
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-700 px-3 py-2.5 text-xs font-semibold text-white min-h-[44px]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{adminProfile ? "Admin Panel" : "Masuk Admin"}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
