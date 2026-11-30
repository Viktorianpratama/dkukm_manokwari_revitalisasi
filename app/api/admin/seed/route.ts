import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { verifyAdminRequest, writeAuditLog } from "@/lib/server-auth";
import {
  SAMPLE_BERITA_LIST,
  SAMPLE_KOPERASI_LIST,
  SAMPLE_PENGADUAN_LIST,
  SAMPLE_UMKM_LIST,
} from "@/lib/seed-data";

export async function POST(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Firebase Admin SDK belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak. Login admin diperlukan." }, { status: 401 });
  }

  try {
    const db = getAdminDb();
    const batch = db.batch();

    for (const item of SAMPLE_UMKM_LIST) {
      const ref = db.collection("umkm").doc(item.kode_umkm);
      batch.set(
        ref,
        {
          ...item,
          foto_ktp_url: "",
          foto_usaha_url: "",
          is_sample: true,
          created_at: FieldValue.serverTimestamp(),
          updated_at: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    batch.set(
      db.collection("counters").doc(`umkm_${new Date().getFullYear()}`),
      { seq: 12 },
      { merge: true }
    );

    for (let i = 0; i < SAMPLE_KOPERASI_LIST.length; i++) {
      const kop = SAMPLE_KOPERASI_LIST[i];
      const ref = db.collection("koperasi").doc(`KOP-SAMPLE-${i + 1}`);
      batch.set(
        ref,
        {
          ...kop,
          is_sample: true,
          created_at: FieldValue.serverTimestamp(),
          updated_at: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    for (const adu of SAMPLE_PENGADUAN_LIST) {
      const ref = db.collection("pengaduan").doc(adu.kode_aduan);
      batch.set(
        ref,
        {
          ...adu,
          is_sample: true,
          created_at: FieldValue.serverTimestamp(),
          updated_at: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    batch.set(
      db.collection("counters").doc(`pengaduan_${new Date().getFullYear()}`),
      { seq: 2 },
      { merge: true }
    );

    for (let i = 0; i < SAMPLE_BERITA_LIST.length; i++) {
      const br = SAMPLE_BERITA_LIST[i];
      const ref = db.collection("berita_agenda").doc(`BERITA-SAMPLE-${i + 1}`);
      batch.set(
        ref,
        {
          ...br,
          is_sample: true,
          created_at: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    await batch.commit();

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "SEED_SAMPLE_DATA",
      targetCollection: "umkm,koperasi,pengaduan,berita_agenda",
      targetId: "ALL_SAMPLE",
      detail: "Menambahkan 12 UMKM contoh, 4 Koperasi, 2 Pengaduan, dan 3 Berita/Agenda",
    });

    return NextResponse.json({
      ok: true,
      message: "Berhasil mengisi 12 Data Contoh UMKM, 4 Koperasi, 2 Pengaduan, dan 3 Berita.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengisi data contoh" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Firebase Admin SDK belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const admin = await verifyAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak. Login admin diperlukan." }, { status: 401 });
  }

  try {
    const db = getAdminDb();
    const collections = ["umkm", "koperasi", "pengaduan", "berita_agenda"] as const;
    let deletedCount = 0;

    for (const col of collections) {
      const snap = await db.collection(col).where("is_sample", "==", true).get();
      if (!snap.empty) {
        const batch = db.batch();
        snap.docs.forEach((d) => {
          batch.delete(d.ref);
          deletedCount += 1;
        });
        await batch.commit();
      }
    }

    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "DELETE_ALL_SAMPLE_DATA",
      targetCollection: "umkm,koperasi,pengaduan,berita_agenda",
      targetId: "ALL_SAMPLE",
      detail: `Menghapus ${deletedCount} dokumen berlabel Data Contoh`,
    });

    return NextResponse.json({
      ok: true,
      deletedCount,
      message: `Berhasil menghapus ${deletedCount} data contoh dari sistem.`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus data contoh" },
      { status: 500 }
    );
  }
}
