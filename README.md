# Portal UMKM Manokwari Satu Pintu

Revitalisasi Website Resmi **Dinas Koperasi dan UKM Kabupaten Manokwari** (`dinkopukm.manokwarikab.go.id`) menjadi portal layanan satu pintu berbasis **Next.js 14 App Router + TypeScript + Tailwind CSS + Firebase (Firestore, Auth, Storage)**.

## Fitur Utama (Milestone 0 – 8)
- **Beranda (`/`)**: Hero modern tanpa duplikasi teks, statistik real-time dari Firestore (menggantikan angka statis `0`), 6 UMKM terverifikasi terbaru, berita & agenda dinas, serta bagian bukti masalah *Before vs After* + kutipan Ombudsman RI Papua Barat.
- **Profil Dinas & Data Koperasi (`/profil`)**: Profil instansi, visi & misi, struktur bidang, panduan layanan, dan tabel koperasi langsung dari Firestore.
- **Daftar UMKM (`/daftar`)**: Validasi Zod (NIK 16 digit), cek duplikat NIK di Firestore, generate ID sekuensial `MKW-YYYY-NNNN`, kompresi foto KTP di browser (~60–150 KB) dan simpan aman ke koleksi privat Firestore `umkm_dokumen` (**100% gratis di Firebase Spark tanpa perlu Storage Blaze**), QR Code & tombol bagikan WhatsApp.
- **Cek Status NIB (`/cek-status`)**: Pencarian berbasis ID `MKW`, NIK, atau Nama Usaha langsung ke Firestore, `StatusTimeline`, fitur *Perbaiki Data*, dan tombol Hubungi Admin via WhatsApp.
- **Pengaduan Satu Pintu (`/pengaduan` & `/pengaduan/cek`)**: Form pengaduan dengan ID `ADU-YYYY-NNNN`, status `BARU → DIPROSES → SELESAI`, dan balasan admin.
- **Katalog UMKM Publik (`/katalog` & `/katalog/[id]`)**: Filter distrik (9 distrik Manokwari), jenis usaha, sort, pagination 12/halaman, dan tombol WhatsApp pemilik usaha.
- **Akun Pelaku UMKM (`/akun`)**: Opsional login/registrasi warga untuk memantau seluruh pengajuan UMKM & pengaduan milik sendiri.
- **Dashboard Admin Multi-Role (`/admin` & `/admin/login`)**: Proteksi middleware + verifikasi Firebase Admin SDK, dukungan role `super_admin`, `admin`, dan `petugas`, verifikasi/tolak UMKM, balas pengaduan, CRUD Koperasi, CRUD Berita/Agenda, grafik Recharts, Export Excel (`.xlsx`) & CSV BOM UTF-8, seed/hapus 12 data contoh, serta Audit Log IT Governance.
- **Lite Mode**: Toggle hemat kuota di header (`localStorage: liteMode`) yang menyembunyikan gambar/banner dan animasi untuk jaringan 3G.

---

## Cara Menjalankan di Lokal

1. **Siapkan Environment Variables**
   Salin `.env.example` menjadi `.env.local`:
   ```bash
   copy .env.example .env.local
   ```
   Isi seluruh nilai `NEXT_PUBLIC_FIREBASE_*` dan `FIREBASE_ADMIN_*` dari Firebase Console.

2. **Install Dependencies & Jalankan Dev Server**
   ```bash
   npm install
   npm run dev
   ```
   Buka `http://localhost:3000`.

3. **Buat Akun Multi-Role Awal (Otomatis)**
   Setelah `.env.local` terisi dan Authentication Email/Password diaktifkan di Firebase Console, jalankan:
   ```bash
   node scripts/bootstrap-accounts.mjs
   ```
   Akun yang otomatis dibuat:
   - `superadmin@manokwarikab.go.id` (Super Admin)
   - `admin@manokwarikab.go.id` (Admin Verifikator)
   - `petugas@manokwarikab.go.id` (Petugas Layanan)
   - `mama.ani@umkm-manokwari.id` (Akun Pelaku UMKM)
   - Password default admin: `DkukmManokwari2026!` (ubah lewat env `BOOTSTRAP_ADMIN_PASSWORD` atau di Firebase Console).

4. **Terapkan Rules di Firebase Console (Gratis Spark Plan)**
   - Salin isi `firestore.rules` ke **Firestore Database → Rules → Publish**.
   - Tidak perlu mengaktifkan Firebase Storage / Blaze Plan — upload KTP otomatis dikompresi ke koleksi privat `umkm_dokumen`.
   - Buat composite indexes yang tercantum di `Schema.sql` (atau klik tautan index otomatis yang muncul di log server jika diperlukan).

---

## Deploy ke Vercel

1. Push repository ke GitHub (pastikan `.env.local` **tidak** ter-commit — sudah diabaikan oleh `.gitignore`).
2. Import project di Vercel Dashboard.
3. Masukkan seluruh variabel dari `.env.example` ke **Vercel → Project Settings → Environment Variables**.
4. Deploy (region diset ke `sin1` Singapura di `vercel.json` agar latensi ke Manokwari optimal).

---

## Checklist Definition of Done (PRD B.8)
- [x] Daftar UMKM tersimpan di Firestore, muncul di Admin
- [x] Cek status query Firestore, bukan filter frontend
- [x] Export Excel = data yang ada di tabel (`DKUKM-Manokwari-YYYY-MM-DD.xlsx`)
- [x] Login admin salah ditolak + proteksi middleware
- [x] Lite Mode matikan gambar & animasi
- [x] Tidak ada NIK di `console.log`
- [x] `.env.local` tidak ter-commit
