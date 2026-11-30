import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest, writeAuditLog } from "@/lib/server-auth";
import { STATUS_PENGADUAN_LIST } from "@/lib/constants";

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
    const kode_aduan = String(body?.kode_aduan || "").trim();
    const status = String(body?.status || "").trim();
    const balasan_admin = String(body?.balasan_admin || "").trim();

    if (
      !kode_aduan ||
      !STATUS_PENGADUAN_LIST.includes(status as (typeof STATUS_PENGADUAN_LIST)[number])
    ) {
      return NextResponse.json({ error: "Data status pengaduan tidak valid." }, { status: 400 });
    }

    const db = getAdminDb();
    const ref = db.collection("pengaduan").doc(kode_aduan);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Pengaduan tidak ditemukan." }, { status: 404 });
    }

    await ref.update({
      status,
      balasan_admin,
      handled_by: admin.email,
      updated_at: FieldValue.serverTimestamp(),
    });

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: `PENGADUAN_${status}`,
      targetCollection: "pengaduan",
      targetId: kode_aduan,
      detail: `Status -> ${status}. Balasan: ${balasan_admin.slice(0, 80)}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui pengaduan" },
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

  const kode = (new URL(request.url).searchParams.get("kode") || "").trim();
  if (!kode) {
    return NextResponse.json({ error: "Kode pengaduan wajib disertakan." }, { status: 400 });
  }

  try {
    await getAdminDb().collection("pengaduan").doc(kode).delete();
    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "DELETE_PENGADUAN",
      targetCollection: "pengaduan",
      targetId: kode,
      detail: `Menghapus pengaduan ${kode}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus pengaduan" },
      { status: 500 }
    );
  }
}
