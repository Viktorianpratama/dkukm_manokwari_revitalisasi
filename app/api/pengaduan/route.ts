import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { pengaduanSchema } from "@/lib/validations";
import { generateNextSequentialCode, toIsoString } from "@/lib/firestore-helpers";
import { verifyCitizenToken } from "@/lib/server-auth";

export async function GET(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Firebase Admin SDK belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const kode = (new URL(request.url).searchParams.get("kode") || "")
    .trim()
    .toUpperCase();

  if (!kode) {
    return NextResponse.json(
      { error: "Masukkan kode pengaduan (contoh: ADU-2026-0001)." },
      { status: 400 }
    );
  }

  try {
    const docSnap = await getAdminDb().collection("pengaduan").doc(kode).get();
    if (!docSnap.exists) {
      return NextResponse.json(
        { error: "Kode pengaduan tidak ditemukan. Periksa kembali kode ADU Anda." },
        { status: 404 }
      );
    }

    const data = docSnap.data()!;
    return NextResponse.json({
      pengaduan: {
        id: docSnap.id,
        kode_aduan: data.kode_aduan || docSnap.id,
        umkm_id: data.umkm_id || null,
        nama_pelapor: data.nama_pelapor || "",
        no_hp: data.no_hp || "",
        kategori: data.kategori || "Lainnya",
        judul: data.judul || "",
        isi: data.isi || "",
        status: data.status || "BARU",
        balasan_admin: data.balasan_admin || "",
        handled_by: data.handled_by || "",
        created_at: toIsoString(data.created_at),
        updated_at: toIsoString(data.updated_at),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memeriksa pengaduan" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isFirebaseAdminConfigured) {
    return NextResponse.json(
      { error: "Layanan data sedang dalam penyiapan sistem." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = pengaduanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pengaduan belum valid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const citizen = await verifyCitizenToken(request);
    const kode_aduan = await generateNextSequentialCode("pengaduan", "ADU");
    const db = getAdminDb();

    await db
      .collection("pengaduan")
      .doc(kode_aduan)
      .set({
        kode_aduan,
        umkm_id: data.umkm_id ? data.umkm_id.toUpperCase() : null,
        nama_pelapor: data.nama_pelapor,
        no_hp: data.no_hp,
        kategori: data.kategori,
        judul: data.judul,
        isi: data.isi,
        status: "BARU",
        balasan_admin: "",
        is_sample: false,
        owner_uid: citizen?.uid || "",
        created_at: FieldValue.serverTimestamp(),
        updated_at: FieldValue.serverTimestamp(),
      });

    return NextResponse.json(
      {
        ok: true,
        kode_aduan,
        status: "BARU",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan pengaduan" },
      { status: 500 }
    );
  }
}
