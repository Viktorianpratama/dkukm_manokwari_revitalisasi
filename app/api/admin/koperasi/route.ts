import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest, writeAuditLog } from "@/lib/server-auth";
import { koperasiSchema } from "@/lib/validations";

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
    const parsed = koperasiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data koperasi belum valid.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const ref = await getAdminDb()
      .collection("koperasi")
      .add({
        ...parsed.data,
        is_sample: false,
        created_at: FieldValue.serverTimestamp(),
        updated_at: FieldValue.serverTimestamp(),
      });

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "CREATE_KOPERASI",
      targetCollection: "koperasi",
      targetId: ref.id,
      detail: `Menambah koperasi ${parsed.data.nama_koperasi}`,
    });

    return NextResponse.json({ ok: true, id: ref.id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah koperasi" },
      { status: 500 }
    );
  }
}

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
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "ID Koperasi wajib diisi." }, { status: 400 });
    }

    const parsed = koperasiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data koperasi belum valid." }, { status: 400 });
    }

    await getAdminDb()
      .collection("koperasi")
      .doc(id)
      .update({
        ...parsed.data,
        updated_at: FieldValue.serverTimestamp(),
      });

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "UPDATE_KOPERASI",
      targetCollection: "koperasi",
      targetId: id,
      detail: `Memperbarui koperasi ${parsed.data.nama_koperasi}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui koperasi" },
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
    return NextResponse.json({ error: "ID koperasi wajib disertakan." }, { status: 400 });
  }

  try {
    await getAdminDb().collection("koperasi").doc(id).delete();
    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "DELETE_KOPERASI",
      targetCollection: "koperasi",
      targetId: id,
      detail: `Menghapus koperasi ${id}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus koperasi" },
      { status: 500 }
    );
  }
}
