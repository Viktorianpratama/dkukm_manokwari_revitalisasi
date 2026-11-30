import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest } from "@/lib/server-auth";

export async function GET(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi." }, { status: 503 });
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses admin ditolak." }, { status: 401 });
  }

  const kode = (new URL(request.url).searchParams.get("kode") || "")
    .trim()
    .toUpperCase();
  if (!kode) {
    return NextResponse.json({ error: "Kode UMKM wajib diisi." }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const docSnap = await db.collection("umkm_dokumen").doc(kode).get();
    if (!docSnap.exists) {
      return NextResponse.json({ dataUrl: null });
    }
    const data = docSnap.data();
    return NextResponse.json({ dataUrl: data?.data_url || null });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat dokumen KTP" },
      { status: 500 }
    );
  }
}
