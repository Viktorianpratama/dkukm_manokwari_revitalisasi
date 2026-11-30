import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function maskNik(nik?: string | null): string {
  if (!nik || nik.length < 8) return "****************";
  return `${nik.slice(0, 4)}********${nik.slice(-4)}`;
}

export function normalizePhoneForWa(phone?: string | null): string {
  if (!phone) return process.env.NEXT_PUBLIC_WA_ADMIN || "6282266516890";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("62")) {
    return digits;
  }
  return `62${digits}`;
}

export function buildWaLink(phone?: string | null, message?: string): string {
  const target = normalizePhoneForWa(phone);
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${target}${text}`;
}

export function formatTanggalId(isoString?: string | null): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jayapura",
  }).format(date) + " WIT";
}

export function formatTanggalSingkat(isoString?: string | null): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jayapura",
  }).format(date);
}
