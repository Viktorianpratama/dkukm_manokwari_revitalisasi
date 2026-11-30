import type { Distrik, JenisUsaha, KategoriPengaduan, StatusPengaduan, StatusUmkm } from "./constants";

export interface SeedUmkmItem {
  kode_umkm: string;
  nama_usaha: string;
  nama_pemilik: string;
  nik: string;
  jenis_usaha: JenisUsaha;
  distrik: Distrik;
  alamat: string;
  no_hp: string;
  nib: string;
  deskripsi: string;
  status: StatusUmkm;
  alasan_penolakan?: string;
}

export const SAMPLE_UMKM_LIST: SeedUmkmItem[] = [
  {
    kode_umkm: "MKW-2026-0001",
    nama_usaha: "Papeda Mama Ani [Data Contoh]",
    nama_pemilik: "Ani Wondiwoy",
    nik: "9202011201900001",
    jenis_usaha: "Kuliner",
    distrik: "Manokwari Barat",
    alamat: "Jl. Yos Sudarso No. 12 Sanggeng",
    no_hp: "081234567890",
    nib: "9120201123451",
    deskripsi: "Papeda kuah kuning ikan cakalang khas Manokwari siap saji dan katering acara adat.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0002",
    nama_usaha: "Noken Papua Anggi Craft [Data Contoh]",
    nama_pemilik: "Yohana Mandacan",
    nik: "9202015403880002",
    jenis_usaha: "Kerajinan",
    distrik: "Manokwari Timur",
    alamat: "Jl. Pasir Putih No. 8, Pasirido",
    no_hp: "081344556602",
    nib: "9120201123452",
    deskripsi: "Kerajinan tas noken kulit kayu dan rajut tradisional Papua berbagai ukuran.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0003",
    nama_usaha: "Ikan Asar Segar Borarsi [Data Contoh]",
    nama_pemilik: "Markus Rumbruren",
    nik: "9202011807850003",
    jenis_usaha: "Perikanan",
    distrik: "Manokwari Selatan",
    alamat: "Kompleks Nelayan Sowi IV",
    no_hp: "082198765403",
    nib: "9120201123453",
    deskripsi: "Pengolahan ikan cakalang dan tongkol asap higienis kemasan vakum tahan kirim.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0004",
    nama_usaha: "Kopi Pegunungan Arfak Prafi [Data Contoh]",
    nama_pemilik: "Slamet Widodo",
    nik: "9202020911820004",
    jenis_usaha: "Pertanian",
    distrik: "Prafi",
    alamat: "SP 4 Kampung Aimasi, Distrik Prafi",
    no_hp: "085244112204",
    nib: "9120201123454",
    deskripsi: "Biji dan bubuk kopi Arabika serta Robusta pilihan petani lokal Manokwari.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0005",
    nama_usaha: "Bengkel Motor Mandiri Warmare [Data Contoh]",
    nama_pemilik: "Budi Santoso",
    nik: "9202032104910005",
    jenis_usaha: "Jasa",
    distrik: "Warmare",
    alamat: "Jl. Poros Warmare-Prafi KM 22",
    no_hp: "081355667705",
    nib: "",
    deskripsi: "Servis rutin sepeda motor, tambal ban tubeless, dan penyedia suku cadang.",
    status: "MENUNGGU_VERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0006",
    nama_usaha: "Abang Abon Ikan Masni [Data Contoh]",
    nama_pemilik: "Siti Aminah",
    nik: "9202046208870006",
    jenis_usaha: "Kuliner",
    distrik: "Masni",
    alamat: "Jalur 3 Kampung Sumber Boga, Masni",
    no_hp: "082233445506",
    nib: "9120201123456",
    deskripsi: "Abon ikan tuna dan keripik keladi oleh-oleh khas Manokwari bersertifikat halal.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0007",
    nama_usaha: "Ukiran Kayu Kasuari Sidey [Data Contoh]",
    nama_pemilik: "Petrus Indow",
    nik: "9202051402790007",
    jenis_usaha: "Kerajinan",
    distrik: "Sidey",
    alamat: "Kampung Sidey Baru RT 02",
    no_hp: "081248009907",
    nib: "",
    deskripsi: "Ukiran kayu besi khas Papua, tifa, dan suvenir kantor pemerintahan.",
    status: "MENUNGGU_VERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0008",
    nama_usaha: "Sayur Hidroponik Amban [Data Contoh]",
    nama_pemilik: "Maria Krey",
    nik: "9202014506930008",
    jenis_usaha: "Pertanian",
    distrik: "Manokwari Utara",
    alamat: "Jl. Gunung Salju Amban Pantai",
    no_hp: "082199001108",
    nib: "9120201123458",
    deskripsi: "Sayuran segar selada, pakcoy, dan kangkung hidroponik bebas pestisida.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0009",
    nama_usaha: "Laundry Kilat Wosi [Data Contoh]",
    nama_pemilik: "Dedi Kurniawan",
    nik: "9202012305940009",
    jenis_usaha: "Jasa",
    distrik: "Manokwari",
    alamat: "Jl. Trikora Wosi Dalam No. 45",
    no_hp: "085399887709",
    nib: "",
    deskripsi: "Jasa cuci setrika kiloan antar-jemput wilayah Wosi, Sanggeng, dan Reremi.",
    status: "BUTUH_PERBAIKAN",
    alasan_penolakan: "Foto KTP belum terbaca jelas, mohon unggah ulang foto KTP yang terang.",
  },
  {
    kode_umkm: "MKW-2026-0010",
    nama_usaha: "Rumput Laut Kering Pulau Mansinam [Data Contoh]",
    nama_pemilik: "Orpa Baransano",
    nik: "9202015012860010",
    jenis_usaha: "Perikanan",
    distrik: "Manokwari Timur",
    alamat: "Kampung Mansinam RT 01",
    no_hp: "081247112210",
    nib: "9120201123460",
    deskripsi: "Budidaya rumput laut olahan dan kerupuk rumput laut kemasan.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0011",
    nama_usaha: "Batik Papua Kasuari Sanggeng [Data Contoh]",
    nama_pemilik: "Hendra Wambrauw",
    nik: "9202011109840011",
    jenis_usaha: "Kerajinan",
    distrik: "Manokwari Barat",
    alamat: "Jl. Merdeka No. 19 Sanggeng",
    no_hp: "082266113311",
    nib: "9120201123461",
    deskripsi: "Produksi kain dan kemeja batik motif Cenderawasih serta tifa Papua Barat.",
    status: "TERVERIFIKASI",
  },
  {
    kode_umkm: "MKW-2026-0012",
    nama_usaha: "Katering Kue Sagu Reremi [Data Contoh]",
    nama_pemilik: "Lusiana Dowansiba",
    nik: "9202016703920012",
    jenis_usaha: "Lainnya",
    distrik: "Manokwari Barat",
    alamat: "Jl. Reremi Puncak No. 7",
    no_hp: "081344009912",
    nib: "",
    deskripsi: "Aneka kue kering sagu, bagea kenari, dan snack box rapat instansi.",
    status: "MENUNGGU_VERIFIKASI",
  },
];

export const SAMPLE_KOPERASI_LIST = [
  {
    nama_koperasi: "Koperasi Produsen Mama Papua Mandiri [Data Contoh]",
    nomor_badan_hukum: "AHU-001241.AH.01.29.2023",
    ketua: "Beatriks Mandacan",
    jumlah_anggota: 64,
    distrik: "Manokwari Barat",
    alamat: "Jl. Yos Sudarso Sanggeng, Manokwari",
    status: "AKTIF" as const,
  },
  {
    nama_koperasi: "Koperasi Tani Prafi Sejahtera [Data Contoh]",
    nomor_badan_hukum: "AHU-004512.AH.01.29.2022",
    ketua: "Suyono Hadi",
    jumlah_anggota: 118,
    distrik: "Prafi",
    alamat: "SP 2 Kampung Udapi Hilir, Prafi",
    status: "AKTIF" as const,
  },
  {
    nama_koperasi: "Koperasi Nelayan Teluk Doreri [Data Contoh]",
    nomor_badan_hukum: "AHU-003890.AH.01.29.2024",
    ketua: "Yoseph Rumbiak",
    jumlah_anggota: 47,
    distrik: "Manokwari Timur",
    alamat: "Pasir Putih, Manokwari Timur",
    status: "AKTIF" as const,
  },
  {
    nama_koperasi: "Koperasi Simpan Pinjam Kasuari Jaya [Data Contoh]",
    nomor_badan_hukum: "AHU-002109.AH.01.29.2021",
    ketua: "Fransiska Kambu",
    jumlah_anggota: 89,
    distrik: "Manokwari Selatan",
    alamat: "Jl. Trikora Sowi, Manokwari Selatan",
    status: "AKTIF" as const,
  },
];

export interface SeedPengaduanItem {
  kode_aduan: string;
  umkm_id: string | null;
  nama_pelapor: string;
  no_hp: string;
  kategori: KategoriPengaduan;
  judul: string;
  isi: string;
  status: StatusPengaduan;
  balasan_admin: string;
}

export const SAMPLE_PENGADUAN_LIST: SeedPengaduanItem[] = [
  {
    kode_aduan: "ADU-2026-0001",
    umkm_id: "MKW-2026-0001",
    nama_pelapor: "Ani Wondiwoy",
    no_hp: "081234567890",
    kategori: "Butuh Pelatihan",
    judul: "Permohonan Pelatihan Kemasan Pangan",
    isi: "Kami pelaku usaha kuliner di Sanggeng membutuhkan pendampingan desain kemasan dan label halal.",
    status: "SELESAI",
    balasan_admin:
      "Terima kasih Mama Ani. Nama usaha sudah masuk daftar peserta Bimtek Kemasan DKUKM bulan ini di Aula Sanggeng.",
  },
  {
    kode_aduan: "ADU-2026-0002",
    umkm_id: "MKW-2026-0009",
    nama_pelapor: "Dedi Kurniawan",
    no_hp: "085399887709",
    kategori: "NIB Tidak Keluar",
    judul: "Kendala Verifikasi NIB di OSS",
    isi: "Sudah mencoba daftar NIB namun data KBLI usaha laundry belum sinkron. Mohon bantuannya.",
    status: "DIPROSES",
    balasan_admin:
      "Petugas pendamping OSS DKUKM sedang memeriksa kode KBLI Anda. Silakan perbaiki foto KTP di menu Cek Status.",
  },
];

export const SAMPLE_BERITA_LIST = [
  {
    judul: "Peluncuran Portal UMKM Manokwari Satu Pintu Tahun 2026",
    ringkasan:
      "Dinas Koperasi dan UKM Kabupaten Manokwari resmi membuka layanan pendaftaran, cek NIB, katalog, dan pengaduan secara terintegrasi.",
    isi: "Sebagai tindak lanjut peningkatan keterbukaan informasi publik dan tata kelola layanan pemerintahan berbasis elektronik, DKUKM Kabupaten Manokwari kini menyediakan layanan satu pintu agar pelaku UMKM dari seluruh 9 distrik dapat mendaftar kurang dari 3 menit tanpa harus bolak-balik ke kantor.",
    tipe: "BERITA" as const,
    tanggal_kegiatan: "30 November 2026",
    lokasi: "Kantor DKUKM Jl. Karya Abri 05 Sanggeng",
    published: true,
  },
  {
    judul: "Klinik Pendampingan NIB & Sertifikasi Halal Gratis Distrik Prafi & Warmare",
    ringkasan:
      "Layanan jemput bola penerbitan NIB OSS-RBA dan konsultasi permodalan KUR bagi pelaku UMKM.",
    isi: "Tim penyuluh DKUKM Kabupaten Manokwari akan hadir di Distrik Prafi dan Warmare untuk membantu pelaku UMKM melengkapi dokumen NIB serta pendaftaran katalog resmi daerah.",
    tipe: "AGENDA" as const,
    tanggal_kegiatan: "10 Desember 2026, 09:00 - 15:00 WIT",
    lokasi: "Aula Kantor Distrik Prafi",
    published: true,
  },
  {
    judul: "Pengumuman Pemutakhiran Data Koperasi Aktif Kabupaten Manokwari",
    ringkasan:
      "Pengurus koperasi diimbau memperbarui data jumlah anggota dan alamat melalui Admin DKUKM.",
    isi: "Dalam rangka sinkronisasi database koperasi daerah yang sebelumnya belum terisi, seluruh pengurus koperasi diharapkan melapor ke Bidang Koperasi atau melalui kontak resmi WhatsApp DKUKM.",
    tipe: "PENGUMUMAN" as const,
    tanggal_kegiatan: "Desember 2026",
    lokasi: "Online & Kantor DKUKM",
    published: true,
  },
];
