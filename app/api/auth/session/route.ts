import { NextRequest, NextResponse } from "next/server";
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebase-admin";
import { ADMIN_SESSION_COOKIE, verifyAdminRequest } from "@/lib/server-auth";

export async function GET(request: NextRequest) {
  const admin = await verifyAdminRequest(request);
  return NextResponse.json({ admin });
}

export async function POST(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Firebase Admin SDK belum dikonfigurasi di .env.local" },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const idToken = body?.idToken as string | undefined;

    if (!idToken) {
      return NextResponse.json(
        { error: "Token autentikasi wajib disertakan" },
        { status: 400 }
      );
    }

    const decoded = await getAdminAuth().verifyIdToken(idToken);
    const adminSnap = await getAdminDb()
      .collection("admins")
      .doc(decoded.uid)
      .get();

    if (!adminSnap.exists) {
      return NextResponse.json(
        {
          error:
            "Akun ini tidak terdaftar sebagai Admin DKUKM Manokwari.",
        },
        { status: 403 }
      );
    }

    const adminData = adminSnap.data();
    if (adminData?.aktif === false) {
      return NextResponse.json(
        { error: "Akun admin ini sedang dinonaktifkan oleh Super Admin." },
        { status: 403 }
      );
    }

    const expiresInMs = 60 * 60 * 8 * 1000;
    const sessionCookie = await getAdminAuth()
      .createSessionCookie(idToken, { expiresIn: expiresInMs })
      .catch(() => idToken);

    const response = NextResponse.json({
      ok: true,
      admin: {
        uid: decoded.uid,
        email: adminData?.email || decoded.email,
        nama: adminData?.nama || "Admin DKUKM",
        role: adminData?.role || "admin",
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 hours
    });

    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memverifikasi sesi admin";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_SESSION_COOKIE);
  return response;
}
