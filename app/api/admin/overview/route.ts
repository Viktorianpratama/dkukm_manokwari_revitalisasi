import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest } from "@/lib/server-auth";
import {
  getPortalStats,
  serializeUmkmAdmin,
  toIsoString,
} from "@/lib/firestore-helpers";

export async function GET(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Firebase Admin SDK belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses admin ditolak." }, { status: 401 });
  }

  try {
    const db = getAdminDb();
    const [{ stats }, umkmSnap, aduSnap, kopSnap, beritaSnap, logsSnap, adminsSnap] =
      await Promise.all([
        getPortalStats(),
        db.collection("umkm").limit(200).get(),
        db.collection("pengaduan").limit(200).get(),
        db.collection("koperasi").limit(100).get(),
        db.collection("berita_agenda").limit(50).get(),
        db.collection("audit_logs").orderBy("created_at", "desc").limit(30).get(),
        admin.role === "super_admin"
          ? db.collection("admins").limit(50).get()
          : Promise.resolve(null),
      ]);

    const umkmList = umkmSnap.docs
      .map((d) => serializeUmkmAdmin(d.id, d.data()))
      .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

    const pengaduanList = aduSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          kode_aduan: data.kode_aduan || d.id,
          umkm_id: data.umkm_id || null,
          nama_pelapor: data.nama_pelapor || "",
          no_hp: data.no_hp || "",
          kategori: data.kategori || "Lainnya",
          judul: data.judul || "",
          isi: data.isi || "",
          status: data.status || "BARU",
          balasan_admin: data.balasan_admin || "",
          handled_by: data.handled_by || "",
          created_at: toIsoString(data.created_at),
          updated_at: toIsoString(data.updated_at),
        };
      })
      .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

    const koperasiList = kopSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        nama_koperasi: data.nama_koperasi || "",
        nomor_badan_hukum: data.nomor_badan_hukum || "",
        ketua: data.ketua || "",
        jumlah_anggota: Number(data.jumlah_anggota || 0),
        distrik: data.distrik || "",
        alamat: data.alamat || "",
        status: data.status || "AKTIF",
        is_sample: Boolean(data.is_sample),
        created_at: toIsoString(data.created_at),
      };
    });

    const beritaList = beritaSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        judul: data.judul || "",
        ringkasan: data.ringkasan || "",
        isi: data.isi || "",
        tipe: data.tipe || "BERITA",
        tanggal_kegiatan: data.tanggal_kegiatan || "",
        lokasi: data.lokasi || "",
        published: Boolean(data.published),
        created_at: toIsoString(data.created_at),
      };
    });

    const auditLogs = logsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actor_email: data.actor_email || "",
        actor_role: data.actor_role || "",
        action: data.action || "",
        target_collection: data.target_collection || "",
        target_id: data.target_id || "",
        detail: data.detail || "",
        created_at: toIsoString(data.created_at),
      };
    });

    const adminUsers = adminsSnap
      ? adminsSnap.docs.map((d) => {
          const data = d.data();
          return {
            uid: d.id,
            email: data.email || "",
            nama: data.nama || "",
            role: data.role || "admin",
            aktif: data.aktif !== false,
            created_at: toIsoString(data.created_at),
          };
        })
      : [];

    return NextResponse.json({
      admin,
      stats,
      umkmList,
      pengaduanList,
      koperasiList,
      beritaList,
      auditLogs,
      adminUsers,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat data admin" },
      { status: 500 }
    );
  }
}
