import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest, writeAuditLog } from "@/lib/server-auth";
import { STATUS_UMKM_LIST } from "@/lib/constants";

export async function PATCH(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi." }, { status: 503 });
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses admin ditolak." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const kode_umkm = String(body?.kode_umkm || "").trim();
    const status = String(body?.status || "").trim();
    const alasan_penolakan = String(body?.alasan_penolakan || "").trim();
    const nib = body?.nib !== undefined ? String(body.nib).trim() : undefined;

    if (!kode_umkm || !STATUS_UMKM_LIST.includes(status as (typeof STATUS_UMKM_LIST)[number])) {
      return NextResponse.json({ error: "Parameter kode atau status tidak valid." }, { status: 400 });
    }

    if ((status === "BUTUH_PERBAIKAN" || status === "DITOLAK") && !alasan_penolakan) {
      return NextResponse.json(
        { error: "Alasan wajib diisi saat meminta perbaikan atau menolak." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const ref = db.collection("umkm").doc(kode_umkm);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Data UMKM tidak ditemukan." }, { status: 404 });
    }

    await ref.update({
      status,
      alasan_penolakan: status === "TERVERIFIKASI" ? "" : alasan_penolakan,
      ...(nib !== undefined ? { nib } : {}),
      verified_by: admin.email,
      updated_at: FieldValue.serverTimestamp(),
    });

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: `UMKM_${status}`,
      targetCollection: "umkm",
      targetId: kode_umkm,
      detail: alasan_penolakan ? `Status -> ${status}. Catatan: ${alasan_penolakan}` : `Status -> ${status}`,
    });

    return NextResponse.json({ ok: true, kode_umkm, status });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui status UMKM" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi." }, { status: 503 });
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses admin ditolak." }, { status: 401 });
  }

  const kode_umkm = (new URL(request.url).searchParams.get("kode") || "").trim();
  if (!kode_umkm) {
    return NextResponse.json({ error: "Kode UMKM wajib disertakan." }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    await Promise.all([
      db.collection("umkm").doc(kode_umkm).delete(),
      db.collection("umkm_dokumen").doc(kode_umkm).delete(),
    ]);
    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "DELETE_UMKM",
      targetCollection: "umkm",
      targetId: kode_umkm,
      detail: `Menghapus data UMKM ${kode_umkm}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus UMKM" },
      { status: 500 }
    );
  }
}
