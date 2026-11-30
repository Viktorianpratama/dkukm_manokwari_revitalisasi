import * as XLSX from "xlsx";
import Papa from "papaparse";
import type { Umkm } from "./types";

function getTodayDateSlug(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function mapUmkmExportRows(rows: Umkm[]) {
  return rows.map((u, idx) => ({
    No: idx + 1,
    "Kode UMKM": u.kode_umkm,
    "Nama Usaha": u.nama_usaha,
    "Nama Pemilik": u.nama_pemilik,
    NIK: u.nik_masked || u.nik || "-",
    "Jenis Usaha": u.jenis_usaha,
    Distrik: u.distrik,
    Alamat: u.alamat,
    "No HP": u.no_hp,
    NIB: u.nib || "-",
    Status: u.status,
    "Catatan Admin": u.alasan_penolakan || "-",
    "Tanggal Daftar": u.created_at ? u.created_at.slice(0, 10) : "-",
  }));
}

export function exportUmkmToExcel(rows: Umkm[]) {
  const mapped = mapUmkmExportRows(rows);
  const worksheet = XLSX.utils.json_to_sheet(mapped);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data UMKM");
  const fileName = `DKUKM-Manokwari-${getTodayDateSlug()}.xlsx`;
  XLSX.writeFile(workbook, fileName);
  return fileName;
}

export function exportUmkmToCsv(rows: Umkm[]) {
  const mapped = mapUmkmExportRows(rows);
  const csv = Papa.unparse(mapped);
  // UTF-8 BOM so Excel opens Indonesian characters cleanly
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const fileName = `DKUKM-Manokwari-${getTodayDateSlug()}.csv`;
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return fileName;
}
