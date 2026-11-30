import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { serializeUmkmPublic } from "@/lib/firestore-helpers";
import { umkmUpdateWargaSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Layanan data sedang dalam penyiapan sistem." },
      { status: 503 }
    );
  }

  const q = (new URL(request.url).searchParams.get("q") || "").trim();
  if (!q) {
    return NextResponse.json({ error: "Masukkan ID MKW, NIK, atau Nama Usaha." }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const upper = q.toUpperCase();
    const results: ReturnType<typeof serializeUmkmPublic>[] = [];

    // 1. Direct lookup by MKW-YYYY-NNNN document ID
    if (/^MKW-\d{4}-\d{4}$/i.test(upper)) {
      const docSnap = await db.collection("umkm").doc(upper).get();
      if (docSnap.exists && docSnap.data()) {
        results.push(serializeUmkmPublic(docSnap.id, docSnap.data()!));
      }
    }
    // 2. Exact lookup by 16-digit NIK
    else if (/^\d{16}$/.test(q)) {
      const nikSnap = await db
        .collection("umkm")
        .where("nik", "==", q)
        .limit(5)
        .get();
      nikSnap.docs.forEach((d) => results.push(serializeUmkmPublic(d.id, d.data())));
    }
    // 3. Prefix/Exact query by Nama Usaha (with Firestore where range + limit)
    else {
      const exactSnap = await db
        .collection("umkm")
        .where("nama_usaha", ">=", q)
        .where("nama_usaha", "<=", q + "\uf8ff")
        .limit(10)
        .get();
      exactSnap.docs.forEach((d) => results.push(serializeUmkmPublic(d.id, d.data())));

      // Also check case-insensitive title-cased fallback on bounded sample if prefix empty
      if (results.length === 0) {
        const cap = q
          .split(" ")
          .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
          .join(" ");
        if (cap !== q) {
          const capSnap = await db
            .collection("umkm")
            .where("nama_usaha", ">=", cap)
            .where("nama_usaha", "<=", cap + "\uf8ff")
            .limit(10)
            .get();
          capSnap.docs.forEach((d) =>
            results.push(serializeUmkmPublic(d.id, d.data()))
          );
        }
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memeriksa status UMKM" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Firebase Admin SDK belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const kode_umkm = String(body?.kode_umkm || "").trim().toUpperCase();
    const nik_verifikasi = String(body?.nik_verifikasi || "").trim();

    if (!/^MKW-\d{4}-\d{4}$/.test(kode_umkm)) {
      return NextResponse.json({ error: "Kode UMKM tidak valid." }, { status: 400 });
    }
    if (!/^\d{16}$/.test(nik_verifikasi)) {
      return NextResponse.json(
        { error: "Masukkan 16 digit NIK pemilik untuk konfirmasi perbaikan data." },
        { status: 400 }
      );
    }

    const parsed = umkmUpdateWargaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data perbaikan belum valid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const docRef = db.collection("umkm").doc(kode_umkm);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Data UMKM tidak ditemukan." }, { status: 404 });
    }

    const current = snap.data()!;
    if (current.nik !== nik_verifikasi) {
      return NextResponse.json(
        { error: "NIK konfirmasi tidak cocok dengan data pendaftaran ini." },
        { status: 403 }
      );
    }

    const v = parsed.data;
    await docRef.update({
      nama_usaha: v.nama_usaha,
      nama_pemilik: v.nama_pemilik,
      jenis_usaha: v.jenis_usaha,
      distrik: v.distrik,
      alamat: v.alamat,
      no_hp: v.no_hp,
      nib: v.nib || "",
      deskripsi: v.deskripsi || "",
      ...(v.foto_ktp_url ? { foto_ktp_url: v.foto_ktp_url } : {}),
      ...(v.foto_usaha_url ? { foto_usaha_url: v.foto_usaha_url } : {}),
      ...(v.foto_ktp_data ? { has_ktp: true } : {}),
      status: "MENUNGGU_VERIFIKASI",
      alasan_penolakan: "",
      updated_at: FieldValue.serverTimestamp(),
    });

    if (v.foto_ktp_data) {
      await db.collection("umkm_dokumen").doc(kode_umkm).set(
        {
          kode_umkm,
          data_url: v.foto_ktp_data,
          updated_at: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    const updatedSnap = await docRef.get();
    return NextResponse.json({
      ok: true,
      umkm: serializeUmkmPublic(updatedSnap.id, updatedSnap.data()!),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui data" },
      { status: 500 }
    );
  }
}
