import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyCitizenToken } from "@/lib/server-auth";
import { serializeUmkmPublic, toIsoString } from "@/lib/firestore-helpers";

export async function GET(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi" }, { status: 503 });
  }

  const citizen = await verifyCitizenToken(request);
  if (!citizen) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
  }

  try {
    const db = getAdminDb();
    const [umkmSnap, aduSnap] = await Promise.all([
      db.collection("umkm").where("owner_uid", "==", citizen.uid).get(),
      db.collection("pengaduan").where("owner_uid", "==", citizen.uid).get(),
    ]);

    const umkmList = umkmSnap.docs.map((d) => serializeUmkmPublic(d.id, d.data()));
    const pengaduanList = aduSnap.docs.map((d) => {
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
        created_at: toIsoString(data.created_at),
        updated_at: toIsoString(data.updated_at),
      };
    });

    return NextResponse.json({ umkmList, pengaduanList });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat data akun" },
      { status: 500 }
    );
  }
}
