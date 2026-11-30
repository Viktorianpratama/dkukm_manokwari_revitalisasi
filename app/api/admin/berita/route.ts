import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest, writeAuditLog } from "@/lib/server-auth";
import { beritaSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi." }, { status: 503 });
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses admin ditolak." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = beritaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data berita/agenda belum valid.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const ref = await getAdminDb()
      .collection("berita_agenda")
      .add({
        ...parsed.data,
        is_sample: false,
        created_at: FieldValue.serverTimestamp(),
      });

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "CREATE_BERITA_AGENDA",
      targetCollection: "berita_agenda",
      targetId: ref.id,
      detail: `Menambah ${parsed.data.tipe}: ${parsed.data.judul}`,
    });

    return NextResponse.json({ ok: true, id: ref.id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah berita/agenda" },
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

  const id = (new URL(request.url).searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ error: "ID berita wajib disertakan." }, { status: 400 });
  }

  try {
    await getAdminDb().collection("berita_agenda").doc(id).delete();
    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "DELETE_BERITA_AGENDA",
      targetCollection: "berita_agenda",
      targetId: id,
      detail: `Menghapus berita/agenda ${id}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus berita" },
      { status: 500 }
    );
  }
}
