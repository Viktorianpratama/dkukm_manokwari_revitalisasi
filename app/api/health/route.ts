import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { isFirebaseClientConfigured } from "@/lib/firebase-client";

export async function GET() {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({
      status: "needs_env",
      firebaseClientConfigured: isFirebaseClientConfigured,
      firebaseAdminConfigured: false,
      message:
        "Environment variables Firebase belum diisi di .env.local. Ikuti panduan setup untuk menghubungkan Firestore.",
    });
  }

  try {
    const snap = await getAdminDb().collection("umkm").limit(1).get();
    return NextResponse.json({
      status: "connected",
      firebaseClientConfigured: isFirebaseClientConfigured,
      firebaseAdminConfigured: true,
      firestoreReachable: true,
      sampleDocCount: snap.size,
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        firebaseClientConfigured: isFirebaseClientConfigured,
        firebaseAdminConfigured: true,
        firestoreReachable: false,
        error: err instanceof Error ? err.message : "Unknown Firestore error",
      },
      { status: 500 }
    );
  }
}
