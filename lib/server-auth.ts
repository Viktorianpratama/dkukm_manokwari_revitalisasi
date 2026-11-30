import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebase-admin";
import type { AdminUser } from "@/lib/types";

export const ADMIN_SESSION_COOKIE = "dkukm_admin_session";

export async function verifyAdminRequest(
  request?: NextRequest
): Promise<AdminUser | null> {
  if (!isFirebaseAdminConfigured) return null;

  let token: string | undefined;
  let isCookieToken = false;

  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }
  }

  if (!token) {
    const cookieStore = cookies();
    token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    isCookieToken = Boolean(token);
  }

  if (!token) return null;

  try {
    const adminAuth = getAdminAuth();
    const decoded = isCookieToken
      ? await adminAuth
          .verifySessionCookie(token, true)
          .catch(() => adminAuth.verifyIdToken(token!))
      : await adminAuth.verifyIdToken(token);
    const adminDoc = await getAdminDb()
      .collection("admins")
      .doc(decoded.uid)
      .get();

    if (!adminDoc.exists) return null;
    const data = adminDoc.data();
    if (!data || data.aktif === false) return null;

    return {
      uid: decoded.uid,
      email: data.email || decoded.email || "",
      nama: data.nama || "Admin DKUKM",
      role: data.role || "admin",
      aktif: true,
      created_at: data.created_at?.toDate?.()?.toISOString?.() || "",
    };
  } catch {
    return null;
  }
}

export async function verifyCitizenToken(
  request: NextRequest
): Promise<{ uid: string; email: string } | null> {
  if (!isFirebaseAdminConfigured) return null;
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    return { uid: decoded.uid, email: decoded.email || "" };
  } catch {
    return null;
  }
}

export async function writeAuditLog(params: {
  actorEmail: string;
  actorRole: string;
  action: string;
  targetCollection: string;
  targetId: string;
  detail: string;
}) {
  if (!isFirebaseAdminConfigured) return;
  try {
    await getAdminDb().collection("audit_logs").add({
      actor_email: params.actorEmail,
      actor_role: params.actorRole,
      action: params.action,
      target_collection: params.targetCollection,
      target_id: params.targetId,
      detail: params.detail,
      created_at: FieldValue.serverTimestamp(),
    });
  } catch {
    // audit log failure should not break primary operation
  }
}
