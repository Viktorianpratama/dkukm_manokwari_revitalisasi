import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { umkmSchema } from "@/lib/validations";
import {
  generateNextSequentialCode,
  serializeUmkmPublic,
} from "@/lib/firestore-helpers";
import { verifyCitizenToken } from "@/lib/server-auth";
import type { Umkm } from "@/lib/types";

export async function GET(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json({
      configured: false,
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      totalPages: 0,
    });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const distrik = (searchParams.get("distrik") || "").trim();
    const jenis = (searchParams.get("jenis") || "").trim();
    const sort = searchParams.get("sort") === "nama" ? "nama" : "terbaru";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(24, Math.max(1, Number(searchParams.get("pageSize") || 12)));

    const db = getAdminDb();
    let query: FirebaseFirestore.Query = db
      .collection("umkm")
      .where("status", "==", "TERVERIFIKASI");

    if (distrik && distrik !== "SEMUA") {
      query = query.where("distrik", "==", distrik);
    }
    if (jenis && jenis !== "SEMUA") {
      query = query.where("jenis_usaha", "==", jenis);
    }

    const snap = await query.get();
    let items: Umkm[] = snap.docs.map((d) => serializeUmkmPublic(d.id, d.data()));

    if (search) {
      items = items.filter(
        (u) =>
          u.nama_usaha.toLowerCase().includes(search) ||
          u.nama_pemilik.toLowerCase().includes(search) ||
          u.kode_umkm.toLowerCase().includes(search) ||
          (u.deskripsi || "").toLowerCase().includes(search)
      );
    }

    if (sort === "nama") {
      items.sort((a, b) => a.nama_usaha.localeCompare(b.nama_usaha, "id"));
    } else {
      items.sort((a, b) =>
        (b.created_at || "").localeCompare(a.created_at || "")
      );
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const paged = items.slice((safePage - 1) * pageSize, safePage * pageSize);

    return NextResponse.json({
      configured: true,
      items: paged,
      total,
      page: safePage,
      pageSize,
      totalPages,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat katalog UMKM" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      {
        error:
          "Layanan penyimpanan data sedang dalam penyiapan sistem. Silakan coba beberapa saat lagi.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = umkmSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pendaftaran belum valid. Periksa kolom yang ditandai.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = getAdminDb();

    // Check duplicate NIK in Firestore
    const dupSnap = await db
      .collection("umkm")
      .where("nik", "==", data.nik)
      .limit(1)
      .get();

    if (!dupSnap.empty) {
      const existing = dupSnap.docs[0].data();
      const existingKode = existing.kode_umkm || dupSnap.docs[0].id;
      const existingNamaUsaha = existing.nama_usaha || "UMKM Terdaftar";
      return NextResponse.json(
        {
          error: `NIK ini sudah terdaftar sebagai ${existingNamaUsaha}. Mau cek status?`,
          duplicate: true,
          existingKode,
          existingNamaUsaha,
        },
        { status: 409 }
      );
    }

    const citizen = await verifyCitizenToken(request);
    const kode_umkm = await generateNextSequentialCode("umkm", "MKW");
    const hasKtp = Boolean(data.foto_ktp_data || data.foto_ktp_url);

    await db
      .collection("umkm")
      .doc(kode_umkm)
      .set({
        kode_umkm,
        nama_usaha: data.nama_usaha,
        nama_pemilik: data.nama_pemilik,
        nik: data.nik,
        jenis_usaha: data.jenis_usaha,
        distrik: data.distrik,
        alamat: data.alamat,
        no_hp: data.no_hp,
        nib: data.nib || "",
        deskripsi: data.deskripsi || "",
        foto_ktp_url: data.foto_ktp_url || "",
        has_ktp: hasKtp,
        foto_usaha_url: data.foto_usaha_url || "",
        status: "MENUNGGU_VERIFIKASI",
        alasan_penolakan: "",
        is_sample: false,
        owner_uid: citizen?.uid || "",
        created_at: FieldValue.serverTimestamp(),
        updated_at: FieldValue.serverTimestamp(),
      });

    if (data.foto_ktp_data) {
      await db.collection("umkm_dokumen").doc(kode_umkm).set({
        kode_umkm,
        data_url: data.foto_ktp_data,
        updated_at: FieldValue.serverTimestamp(),
      });
    }

    return NextResponse.json(
      {
        ok: true,
        kode_umkm,
        nama_usaha: data.nama_usaha,
        status: "MENUNGGU_VERIFIKASI",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menyimpan pendaftaran UMKM",
      },
      { status: 500 }
    );
  }
}
