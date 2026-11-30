# Revitalisasi Website Dinas Koperasi UKM Manokwari Berbasis Portal Satu Pintu
### Portal UMKM Manokwari Satu Pintu — PRD + Setup Firebase + Style + Prompt Per Milestone (All-in-One)

> **Dokumen induk pembangunan — VERSI FIREBASE SAJA**
> Domain lama yang diperbaiki: `https://dinkopukm.manokwarikab.go.id`
> Domain baru: `https://dkukm-manokwari.vercel.app` (sementara) / `https://umkm.manokwarikab.go.id`
> Tanggal: 30 November 2026 — Manokwari, Papua Barat
> **Aturan:** Jangan pakai Supabase / MongoDB / lapor.go.id. Hanya Firebase + Next.js + Vercel.

---

## BAGIAN A — PRD: MASALAH & APA YANG MAU DIBUAT

### A.1 Ringkasan
**Portal UMKM Manokwari Satu Pintu** adalah perbaikan total website DKUKM dari website yang hidup tapi rusak menjadi portal layanan UMKM yang benar-benar bisa dipakai.

Satu pintu: Daftar UMKM -> Cek NIB -> Lapor Kendala -> Admin Verifikasi -> Muncul di Katalog. Tidak ada lompat ke website lain.

Satu kalimat untuk dosen:
> Dari website yang menampilkan "JUMLAH KOPERASI 0, JUMLAH UKM 0" dan teks duplikat, menjadi portal yang membuat data UMKM Manokwari benar-benar tercatat, bisa dicari, dan bisa diadukan dalam satu tempat.

### A.2 Bukti Masalah Nyata
**Bukti 1 — Website DKUKM Buruk:**
Link `https://dinkopukm.manokwarikab.go.id` saat dibuka:
```
Selamat Datangdi Website Resmi, Dinas Koperasi dan UKM Kabupaten Manokwari
... diulang 4x tanpa spasi
JUMLAH KOPERASI, 0
JUMLAH UKM, 0
```
Artinya database tidak terisi / tidak terhubung.

**Bukti 2 — Ombudsman 47 OPD Hanya 6 Aktif:**
Sumber: Ombudsman RI Papua Barat, "KETERBUKAAN INFORMASI PUBLIK DI PAPUA BARAT RENDAH", 04 Juli 2022, Tabura Pos
Link: `https://staging.ombudsman.go.[STRIPPED 78 bytes]
Kutipan:
> Kepala Perwakilan Ombudsman RI Papua Barat, Musa Sombuk mengungkapkan dari 47 Organisasi Perangkat Daerah (OPD) dilingkungan Pemerintah Provinsi Papua Barat hanya 6 OPD yang memiliki website aktif dan terupdate.
> ...mendapati 5 hingga 6 OPD yang mempunyai website aktif dan selalu terupdate. Lebih dari itu, websitenya tidak aktif.

**Bukti 3 — OPD Lain 404:** `https://dinsos.manokwarikab.go.id` 404 saat dibuka.

**Bukti 4 — Pengelola:** `www.manokwarikab.go.id` dikelola Bidang Pelayanan E-Government Diskominfo Manokwari. Alamat layanan: JALAN KARYA ABRI 05 SANGGENG, MANOKWARI, SENIN-JUMAT 09:00-16:00 WIT.

### A.3 Tujuan & KPI
| Indikator | Sebelum | Target |
|---|---|---|
| UMKM terdata | 0 | 100+ dalam 30 hari |
| Waktu daftar | Ke kantor 1 hari | < 3 menit online |
| Cek status NIB | Tidak bisa | < 10 detik |
| Pengaduan terlacak | 0 | 100% ada ID ADU- |
| Load di 3G | >8 detik / gagal | <3 detik Lite Mode |

### A.4 Persona
- **Warga UMKM:** Mama Ani, 34 th, jual papeda, HP Android 3GB, sinyal 3G, butuh daftar 3 menit.
- **Admin DKUKM:** Staf dinas, verifikasi 20-50 pengajuan/minggu, butuh export Excel 1 klik.
- **Pembeli:** Cari UMKM per distrik.

### A.5 Ruang Lingkup — SEMUA HARUS NYATA
**In Scope (Wajib Real, Bukan Mock):**
- Landing + Statistik Real dari Firestore
- Daftar UMKM (CRUD penuh)
- Cek Status NIB (Query Firestore)
- Pengaduan Satu Pintu (CRUD)
- Katalog UMKM (Search + Filter Firestore)
- Dashboard Admin (Verifikasi, Export Excel)
- Lite Mode

**Out of Scope:**
- Tidak pakai lapor.go.id, SMS 1708, Twitter
- Tidak ada pembayaran QRIS di v1
- Tidak ada multi-OPD, fokus DKUKM saja

### A.6 Spesifikasi Fungsi (Ringkas, Detail di Milestone)
1. **Daftar:** Form NIK 16 digit, cek duplikat, generate `MKW-2026-XXXX`, upload KTP max 2MB ke Firebase Storage.
2. **Cek Status:** Input MKW / NIK / Nama -> Timeline Diterima -> Diverifikasi -> Terverifikasi / Butuh Perbaikan + alasan admin.
3. **Pengaduan:** Kategori NIB Tidak Keluar, Data Tidak Muncul, dll -> ID `ADU-2026-XXXX` -> Admin balas -> Warga lihat balasan.
4. **Katalog:** Search + Filter Distrik + Jenis, pagination 12/halaman.
5. **Admin:** Login Firebase Auth, verifikasi, export Excel, grafik per distrik.
6. **Lite Mode:** Matikan gambar, hemat kuota.

---

## BAGIAN B — SETUP FIREBASE SAJA (SETUP.MD)

### B.1 Stack Final — Firebase Only
| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js 14.2 App Router + TypeScript | React + SSR + API bawaan, deploy 1 klik Vercel |
| UI | Tailwind CSS 3.4 + shadcn/ui + Lucide | Konsisten, cepat |
| Form | React Hook Form + Zod | Validasi NIK 16 digit |
| Data | TanStack Query + Firebase SDK | Cache + realtime |
| **Database** | **Firebase Firestore (NoSQL)** | Online, gratis tier, realtime, Auth + Storage satu tempat |
| **Auth** | **Firebase Auth (Email/Password)** | Admin login |
| **Storage** | **Firebase Storage** | KTP / NIB, bucket `dokumen-umkm` |
| **Admin SDK** | `firebase-admin` | Untuk Server Actions yang butuh bypass rules |
| **Export** | `xlsx` + `papaparse` | Excel / CSV real |
| **Grafik** | Recharts | Grafik per distrik |
| **QR** | `qrcode.react` | QR ID UMKM |
| **Hosting** | Vercel | Auto deploy dari GitHub |
| **Monitoring** | Vercel Analytics + Sentry opsional | |

**Kenapa Firebase (bukan Supabase/MongoDB)?**
- 1 project = DB + Auth + Storage + Hosting backup, tidak perlu setup Postgres.
- Firestore realtime cocok untuk status verifikasi yang harus langsung berubah di HP warga.
- Aturan keamanan di `firestore.rules` mudah dipahami dosen.
- Gratis tier cukup untuk 100-500 UMKM pertama.

### B.2 Struktur Folder
```
dkukm-manokwari/
├── app/
│   ├── page.tsx                  # Landing
│   ├── daftar/page.tsx
│   ├── cek-status/page.tsx
│   ├── pengaduan/page.tsx
│   ├── katalog/page.tsx
│   ├── katalog/[id]/page.tsx
│   ├── admin/page.tsx
│   ├── admin/login/page.tsx
│   ├── api/umkm/route.ts         # Opsional, bisa pakai Server Actions
│   └── layout.tsx
├── components/
│   ├── ui/                       # shadcn
│   ├── UmkmCard.tsx
│   ├── UmkmForm.tsx
│   ├── StatusTimeline.tsx
│   ├── ExportButtons.tsx
│   └── LiteModeToggle.tsx
├── lib/
│   ├── firebase-client.ts        # Client SDK
│   ├── firebase-admin.ts         # Admin SDK (server only)
│   ├── validations.ts            # Zod
│   ├── export.ts
│   └── utils.ts
├── .env.local                    # JANGAN COMMIT
├── .env.example                  # Template (file terpisah)
├── firestore.rules               # Rules (file terpisah)
├── schema.sql                    # Dokumentasi skema Firestore (file terpisah)
└── package.json
```

### B.3 Instalasi Firebase (Langkah Wajib)
1. Buka console.firebase.google.com -> Create Project -> Nama `dkukm-manokwari` -> Region `asia-southeast2 (Jakarta)` / `asia-southeast1 (Singapore)` terdekat Papua.
2. Build -> Firestore Database -> Create Database -> Start in Production Mode -> Region sama.
3. Build -> Authentication -> Sign-in method -> Enable Email/Password -> Add User `admin@manokwarikab.go.id` (buat manual).
4. Build -> Storage -> Get Started -> Bucket `dokumen-umkm` -> Production.
5. Project Settings -> Your Apps -> Web App `</>` -> Copy config ke `.env.local`.
6. Project Settings -> Service Accounts -> Generate New Private Key -> Copy ke `.env.local` bagian `FIREBASE_ADMIN_*`.

### B.4 Koleksi Firestore (Lihat Detail di `schema.sql` + `firestore.rules`)
- `umkm/{kode_umkm}` — Dokumen ID = `MKW-2026-XXXX`
- `pengaduan/{kode_aduan}` — Dokumen ID = `ADU-2026-XXXX`
- `koperasi/{autoId}`
- `admins/{uid}` — UID dari Firebase Auth

**Index Wajib Buat di Console:**
- `umkm`: `distrik ASC, status ASC, created_at DESC`
- `umkm`: `jenis_usaha ASC, status ASC`
- `pengaduan`: `status ASC, created_at DESC`

### B.5 File .env.example — Lihat File Terpisah
File `.env.example` sudah dibuat terpisah di paket ini. Isinya:
- `NEXT_PUBLIC_FIREBASE_*` (public, boleh di frontend)
- `FIREBASE_ADMIN_*` (private, hanya server)
- `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_WA_ADMIN`
- **Jangan pernah commit `.env.local` dan private key.**

**Cara Set di Vercel:**
Vercel Dashboard -> Project -> Settings -> Environment Variables -> Paste semua dari `.env.example` yang sudah diisi -> Redeploy.

### B.6 Perintah Instalasi
```bash
npx create-next-app@latest dkukm-manokwari --typescript --tailwind --eslint --app
cd dkukm-manokwari
pnpm add firebase firebase-admin
pnpm add react-hook-form zod @hookform/resolvers
pnpm add @tanstack/react-query xlsx papaparse qrcode.react recharts lucide-react
pnpm add clsx tailwind-merge class-variance-authority
npx shadcn@latest init
npx shadcn@latest add button card input select table badge dialog toast
pnpm dev
pnpm build
vercel --prod
```

### B.7 Contoh Kode Firebase Client (Wajib Pakai Ini)
```ts
// lib/firebase-client.ts
import { initializeApp, getApps } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)
export const storage = getStorage(app)
```

```ts
// lib/firebase-admin.ts - HANYA DI SERVER (Server Actions / Route Handlers)
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  })
}
export const adminDb = getFirestore()
```

### B.8 Checklist Definition of Done
- [ ] Daftar UMKM tersimpan di Firestore, muncul di Admin
- [ ] Cek status query Firestore, bukan filter frontend
- [ ] Export Excel = data yang ada di tabel
- [ ] Login admin salah ditolak
- [ ] Lite Mode matikan gambar
- [ ] Lighthouse Mobile >85
- [ ] Tidak ada NIK di console.log
- [ ] `.env.local` tidak ter-commit

---

## BAGIAN C — STYLE.MD (Sistem Desain)

### C.1 Prinsip
1. Satu Pintu = Satu Visual. Semua halaman header/warna/tombol sama.
2. Mobile dulu: desain 360px dulu, baru desktop.
3. Ringan: tanpa video autoplay, gambar max 200KB.
4. Bahasa sederhana: "Daftar UMKM", "Cek Status", bukan "Submit".
5. Aksesibel: kontras 4.5:1, teks min 14px, tombol min 44px.

### C.2 Token Warna (Jangan Pakai Warna Lain)
```css
:root {
  --primary-600: #0E7490; /* Cyan 700 - tombol utama */
  --primary-500: #06B6D4;
  --primary-50: #ECFEFF;
  --secondary-600: #15803D; /* Green - Terverifikasi */
  --secondary-50: #F0FDF4;
  --accent-500: #F59E0B; /* Amber - Menunggu */
  --danger-600: #DC2626; /* Red - Butuh Perbaikan */
  --neutral-900: #0F172A;
  --neutral-700: #334155;
  --neutral-500: #64748B;
  --neutral-200: #E2E8F0;
  --neutral-100: #F1F5F9;
  --background: #F8FAFC;
}
```
- Tombol Utama: `bg-cyan-700 text-white`
- Badge Terverifikasi: `bg-green-100 text-green-700`
- Badge Menunggu: `bg-amber-100 text-amber-700`
- Badge Butuh Perbaikan: `bg-red-100 text-red-700`
- Jangan pakai merah LAPOR untuk tombol utama.

### C.3 Tipografi
| Elemen | Font | Mobile | Desktop | Berat |
|---|---|---|---|---|
| H1 Hero | Plus Jakarta Sans | 28px | 44px | 800 |
| H2 Section | Inter | 22px | 30px | 700 |
| H3 Kartu | Inter | 16px | 18px | 600 |
| Body | Inter | 14px | 16px | 400 |
| Label Form | Inter | 13px | 14px | 500 |
| Tombol | Inter | 14px | 15px | 600 |

Import: Inter + Plus Jakarta Sans saja.

### C.4 Spacing & Layout
- Container: `max-w-7xl mx-auto px-4 md:px-6`
- Section: `py-12 md:py-16`
- Gap kartu: `gap-4 md:gap-6`
- Padding kartu: `p-4 md:p-6`
- Radius: Kartu `rounded-2xl`, Tombol `rounded-xl`, Input `rounded-lg`, Badge `rounded-full`
- Shadow: Kartu `shadow-sm`, Hover `shadow-md`
- Grid Katalog: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`

### C.5 Komponen
**Header:** Sticky, `bg-white/90 backdrop-blur border-b`, Logo DKUKM cyan + "Portal UMKM Satu Pintu", menu Daftar/Cek/Katalog/Pengaduan, Toggle Lite Mode + Masuk Admin.
**Hero:** `bg-gradient-to-br from-cyan-50 to-green-50`, H1 "Portal UMKM Manokwari Satu Pintu" (span cyan untuk Satu Pintu), CTA Daftar + Cek Status.
**Kartu UMKM:** Gambar 16:9, badge status pojok kanan, tombol Lihat Detail.
**Form:** Label di atas, input `px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-cyan-500`, error merah 12px, tombol submit `bg-cyan-700`.
**Tabel Admin:** Header `bg-slate-50 text-xs uppercase`, baris hover `bg-slate-50`.
**Timeline:** Garis cyan untuk selesai, abu untuk belum, centang hijau.
**Footer:** `bg-slate-900 text-slate-300`, alamat JALAN KARYA ABRI 05 SANGGENG, jam 09:00-16:00 WIT.

### C.6 Responsive & Lite Mode
- Breakpoints: <640 mobile 1 kolom, 640-1024 2 kolom, >1024 3-4 kolom.
- Lite Mode: Matikan gambar hero, animasi, grafik berat -> ganti angka teks, simpan `localStorage: liteMode`.
- Aksesibilitas: Semua input punya label, kontras 5.2:1.

### C.7 Contoh Kode Komponen (Wajib Diikuti)
```tsx
// components/UmkmCard.tsx
export function UmkmCard({ umkm }: { umkm: Umkm }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">
      <div className="p-4 md:p-6">
        <div className="flex justify-between">
          <h3 className="text-[16px] font-semibold text-slate-900">{umkm.nama_usaha}</h3>
          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">{umkm.status}</span>
        </div>
        <p className="text-sm text-slate-500 mt-1">{umkm.jenis_usaha} • {umkm.distrik}</p>
        <button className="mt-4 w-full bg-cyan-700 hover:bg-cyan-800 text-white py-2.5 rounded-xl text-sm font-semibold">Lihat Detail</button>
      </div>
    </div>
  )
}
```

### C.8 Cek Style Sebelum Rilis
- [ ] Tombol utama cyan-700 semua
- [ ] Font hanya Inter + Plus Jakarta Sans
- [ ] Spacing 16/24px konsisten
- [ ] Di HP 360px tidak ada teks keluar kotak
- [ ] Lite Mode bekerja

---

## BAGIAN D — PROMPT PEMBUATAN WEBSITE PER MILESTONE
### Instruksi untuk AI: Kerjakan Milestone berurutan. Jangan lompat. Setiap Milestone harus selesai + bisa diuji sebelum lanjut.

---

### MILESTONE 0 — Setup Project + Firebase (Fondasi)
**Prompt untuk AI:**
> Buatkan project Next.js 14.2 App Router + TypeScript + Tailwind + shadcn/ui dengan nama dkukm-manokwari. Install firebase, firebase-admin, react-hook-form, zod, @tanstack/react-query, xlsx, papaparse, qrcode.react, recharts, lucide-react. Buat struktur folder sesuai PRD Bagian B.2. Buat file lib/firebase-client.ts dan lib/firebase-admin.ts sesuai PRD B.7. Buat file .env.example dari template yang diberikan. Buat halaman kosong dengan header + footer sesuai Style C.5. Pastikan `pnpm dev` jalan tanpa error dan `pnpm build` lolos. Jangan buat fitur lain dulu. Output: project bisa dibuka di localhost:3000 dengan header DKUKM.

**Deliverable M0:** Repo jalan, .env.example ada, Firebase terhubung (cek dengan 1 query kosong ke Firestore).
**Test:** Buka localhost, header muncul, tidak ada error console.

### MILESTONE 1 — Skema Firestore + Auth Admin + Seed
**Prompt untuk AI:**
> Buatkan koleksi Firestore sesuai schema.sql: umkm, pengaduan, koperasi, admins. Buat file firestore.rules dari template dan instruksikan cara paste ke console. Buat halaman /admin/login dengan Firebase Auth Email/Password. Buat fungsi seed 12 UMKM contoh dengan label Data Contoh (Papeda Mama Ani, dll) yang bisa dihapus admin. Buat middleware yang proteksi /admin (jika belum login, redirect ke /admin/login). Jangan buat form daftar dulu. Output: Admin bisa login dengan admin@manokwarikab.go.id dan melihat dashboard kosong + 12 data contoh.

**Deliverable M1:** Auth jalan, Rules terpasang, Seed bisa dihapus.
**Test:** Login salah ditolak, login benar masuk admin, hapus 1 data contoh hilang dari Firestore.

### MILESTONE 2 — Pendaftaran UMKM Baru (Fitur Inti 1)
**Prompt untuk AI:**
> Buatkan halaman /daftar sesuai PRD A.6.1: Form dengan field Nama Usaha, Nama Pemilik, NIK 16 digit, Jenis Usaha, Distrik (9 pilihan), Alamat, No HP, NIB opsional, Deskripsi max 500, Upload KTP max 2MB ke Firebase Storage bucket dokumen-umkm. Validasi pakai Zod + React Hook Form, pesan error bahasa Indonesia sederhana. Cek duplikat NIK di Firestore sebelum simpan. Jika duplikat, tampilkan "NIK ini sudah terdaftar sebagai [Nama Usaha]. Mau cek status?" Generate kode MKW-YYYY-NNNN (hitung count + 1, bukan random). Simpan dengan status MENUNGGU_VERIFIKASI + created_at serverTimestamp. Setelah sukses tampilkan halaman sukses dengan ID, QR, tombol Cek Status dan Bagikan WA. Gunakan style C.4 Form. Jangan buat katalog dulu.

**Deliverable M2:** Warga bisa daftar, data muncul di Firestore, ID benar.
**Test:** Daftar dengan NIK 9201011234567890, cek di Firestore ada, daftar lagi dengan NIK sama ditolak.

### MILESTONE 3 — Cek Status NIB (Fitur Inti 2)
**Prompt untuk AI:**
> Buatkan halaman /cek-status: Input bisa MKW / NIK / Nama Usaha. Query ke Firestore (bukan filter frontend) dengan where + limit. Tampilkan kartu usaha + Timeline Diterima -> Diverifikasi -> Terverifikasi / Butuh Perbaikan + alasan admin jika ada. Tombol Perbaiki Data -> buka form edit yang update dokumen Firestore. Tombol Hubungi Admin via WhatsApp dengan link wa.me + ID. Jika tidak ditemukan tampilkan "Tidak ditemukan. Cek lagi ID atau daftar baru." Pakai komponen StatusTimeline sesuai Style. Jangan buat pengaduan dulu.

**Deliverable M3:** Cek status real dari Firestore.
**Test:** Cari MKW-2026-0001 yang baru didaftar, status muncul Menunggu. Setelah admin verifikasi di M6, status berubah.

### MILESTONE 4 — Pengaduan Satu Pintu (Fitur Inti 3)
**Prompt untuk AI:**
> Buatkan halaman /pengaduan: Form dengan field Nama Pelapor, No HP, Kategori (NIB Tidak Keluar, Data Tidak Muncul, Butuh Modal, Butuh Pelatihan, Izin Lambat, Lainnya), ID UMKM opsional, Judul, Isi. Simpan ke koleksi pengaduan dengan kode ADU-YYYY-NNNN, status BARU. Buatkan halaman /pengaduan/cek untuk cek status dengan kode ADU: tampilkan balasan_admin dari admin jika ada. Validasi Zod. Style sama seperti form daftar.

**Deliverable M4:** Pengaduan tersimpan, bisa dicek statusnya.
**Test:** Buat pengaduan ADU-2026-0001, cek di Firestore ada, cek status dengan kode ADU muncul.

### MILESTONE 5 — Katalog UMKM Publik
**Prompt untuk AI:**
> Buatkan halaman /katalog: Ambil data dari Firestore where status == TERVERIFIKASI saja. Fitur search nama usaha + filter Jenis Usaha + Distrik + Sort Terbaru / Nama A-Z, pagination 12/halaman, query server-side (bukan filter CSS). Buat komponen UmkmCard sesuai Style C.7. Buat halaman detail /katalog/[id] dengan tombol Hubungi via WA. Jika belum ada data terverifikasi, tampilkan "Belum ada UMKM terverifikasi — Jadilah yang pertama". Jangan buat admin dulu.

**Deliverable M5:** Katalog real dari Firestore.
**Test:** Setelah 1 UMKM diverifikasi, muncul di katalog. Yang masih Menunggu tidak muncul.

### MILESTONE 6 — Dashboard Admin + Export Excel (Fitur Admin)
**Prompt untuk AI:**
> Buatkan halaman /admin (proteksi login): Ringkasan Total UMKM, Menunggu Verifikasi badge, Terverifikasi, Pengaduan Baru (semua query count dari Firestore). Tabel UMKM dengan search + filter status + tombol Verifikasi (ubah status jadi TERVERIFIKASI), Tolak + Alasan (ubah jadi BUTUH_PERBAIKAN + alasan), Lihat Detail, Hapus. Tabel Pengaduan dengan tombol ubah status BARU->DIPROSES->SELESAI + input balasan_admin. Grafik Recharts: UMKM per Distrik (bar) + per Jenis (pie). Tombol Export Excel (pakai xlsx lib) dan Export CSV (papaparse + BOM UTF-8) yang export data yang sedang tampil di tabel, bukan data contoh. File nama DKUKM-Manokwari-YYYY-MM-DD.xlsx. Buat CRUD Koperasi sederhana.

**Deliverable M6:** Admin bisa verifikasi, data warga langsung berubah, export berisi data real.
**Test:** Verifikasi MKW-2026-0001 di admin, cek di /cek-status berubah jadi Terverifikasi, cek di /katalog muncul, export Excel buka isinya sama dengan tabel.

### MILESTONE 7 — Landing + Statistik Real + Lite Mode + Polish
**Prompt untuk AI:**
> Buatkan halaman landing / dengan Hero sesuai Style C.5, Statistik Real (count dari Firestore: Total UMKM, Koperasi, Terverifikasi, Pengaduan Selesai — bukan hardcode), 6 UMKM Terbaru dari Firestore, Section Bukti Masalah (Before vs After) dengan kutipan Ombudsman, dan Footer dengan alamat JALAN KARYA ABRI 05 SANGGENG + jam 09:00-16:00 WIT. Tambahkan Toggle Lite Mode di header yang simpan di localStorage dan matikan gambar + animasi. Optimalkan gambar max 200KB, Lighthouse Mobile >85. Perbaiki semua overflow di HP 360px. Hapus semua data contoh jika admin sudah hapus (jangan hardcode).

**Deliverable M7:** Landing lengkap, Lite Mode jalan.
**Test:** Tambah UMKM baru, statistik landing naik +1. Aktifkan Lite Mode, gambar hilang, tetap bisa daftar.

### MILESTONE 8 — Deploy ke Vercel + Uji Akhir (Selesai)
**Prompt untuk AI:**
> Siapkan deploy: Buat README dengan cara run, pastikan .env.local tidak ter-commit (cek .gitignore), buat file vercel.json jika perlu, jalankan pnpm build sampai lolos tanpa error TypeScript. Deploy ke Vercel, set Environment Variables dari .env.example di Vercel Dashboard, test di URL production: daftar UMKM baru, cek status, buat pengaduan, verifikasi di admin, export Excel. Buat checklist Definition of Done dari PRD B.8 dan tandai semua terpenuhi. Jika ada error, perbaiki sampai semua alur jalan di production.

**Deliverable M8:** Website live di https://dkukm-manokwari.vercel.app, semua alur jalan.
**Test Akhir (Uji 5 Menit untuk Dosen):**
1. Buka website lama (teks duplikat + 0) — 1 menit
2. Buka bukti Ombudsman 47->6 — 1 menit
3. Daftar UMKM live di portal baru — 2 menit
4. Export Excel + dashboard admin — 1 menit

---

## PENUTUP
Dokumen ini adalah satu-satunya acuan. Jika ada yang tidak ada di dokumen, tanyakan dulu, jangan tebak.
**Definisi Selesai:** Warga bisa daftar, cek status, lapor, admin bisa verifikasi + export Excel, semua dari HP, tanpa error, tanpa data palsu yang menetap.
**Slogan:** "Dari 0 Data Menjadi Satu Pintu — UMKM Manokwari Naik Kelas."
