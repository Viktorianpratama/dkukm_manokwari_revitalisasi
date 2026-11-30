import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebase-admin";
import { verifyAdminRequest, writeAuditLog } from "@/lib/server-auth";

export async function POST(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi." }, { status: 503 });
  }

  const currentAdmin = await verifyAdminRequest(request);
  if (!currentAdmin || currentAdmin.role !== "super_admin") {
    return NextResponse.json(
      { error: "Hanya Super Admin yang dapat menambah akun staf/admin." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const nama = String(body?.nama || "").trim();
    const password = String(body?.password || "").trim();
    const role = body?.role === "super_admin" || body?.role === "petugas" ? body.role : "admin";

    if (!email || !nama || password.length < 6) {
      return NextResponse.json(
        { error: "Email, nama, dan password (minimal 6 karakter) wajib diisi." },
        { status: 400 }
      );
    }

    const auth = getAdminAuth();
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
      await auth.updateUser(userRecord.uid, { displayName: nama, password });
    } catch {
      userRecord = await auth.createUser({
        email,
        password,
        displayName: nama,
        emailVerified: true,
      });
    }

    await getAdminDb().collection("admins").doc(userRecord.uid).set(
      {
        email,
        nama,
        role,
        aktif: true,
        created_at: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    await writeAuditLog({
      actorEmail: currentAdmin.email,
      actorRole: currentAdmin.role,
      action: "CREATE_OR_UPDATE_ADMIN",
      targetCollection: "admins",
      targetId: userRecord.uid,
      detail: `Menambah/memperbarui akun ${email} (${role})`,
    });

    return NextResponse.json({ ok: true, uid: userRecord.uid }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuat akun admin" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({ error: "Firebase belum dikonfigurasi." }, { status: 503 });
  }

  const currentAdmin = await verifyAdminRequest(request);
  if (!currentAdmin || currentAdmin.role !== "super_admin") {
    return NextResponse.json(
      { error: "Hanya Super Admin yang dapat mengubah status akun admin." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const uid = String(body?.uid || "").trim();
    const aktif = Boolean(body?.aktif);

    if (!uid || uid === currentAdmin.uid) {
      return NextResponse.json(
        { error: "Tidak dapat menonaktifkan akun sendiri." },
        { status: 400 }
      );
    }

    await getAdminDb().collection("admins").doc(uid).update({ aktif });

    await writeAuditLog({
      actorEmail: currentAdmin.email,
      actorRole: currentAdmin.role,
      action: aktif ? "ACTIVATE_ADMIN" : "DEACTIVATE_ADMIN",
      targetCollection: "admins",
      targetId: uid,
      detail: `Mengubah status aktif admin ${uid} -> ${aktif}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui status admin" },
      { status: 500 }
    );
  }
}
