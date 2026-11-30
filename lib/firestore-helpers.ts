import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import type { BeritaAgenda, Koperasi, PortalStats, Umkm } from "@/lib/types";
import { maskNik } from "@/lib/utils";

export function toIsoString(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (
    typeof val === "object" &&
    val !== null &&
    "toDate" in val &&
    typeof (val as { toDate: () => Date }).toDate === "function"
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
}

export function serializeUmkmPublic(
  docId: string,
  data: Record<string, unknown>
): Umkm {
  const nik = typeof data.nik === "string" ? data.nik : "";
  return {
    id: docId,
    kode_umkm: (data.kode_umkm as string) || docId,
    nama_usaha: (data.nama_usaha as string) || "",
    nama_pemilik: (data.nama_pemilik as string) || "",
    nik: "", // Never expose raw NIK in public payloads
    nik_masked: maskNik(nik),
    jenis_usaha: data.jenis_usaha as Umkm["jenis_usaha"],
    distrik: data.distrik as Umkm["distrik"],
    alamat: (data.alamat as string) || "",
    no_hp: (data.no_hp as string) || "",
    nib: (data.nib as string) || "",
    deskripsi: (data.deskripsi as string) || "",
    foto_ktp_url: "", // Never expose KTP URL publicly
    foto_usaha_url: (data.foto_usaha_url as string) || "",
    status: (data.status as Umkm["status"]) || "MENUNGGU_VERIFIKASI",
    alasan_penolakan: (data.alasan_penolakan as string) || "",
    is_sample: Boolean(data.is_sample),
    created_at: toIsoString(data.created_at),
    updated_at: toIsoString(data.updated_at),
  };
}

export function serializeUmkmAdmin(
  docId: string,
  data: Record<string, unknown>
): Umkm {
  const nik = typeof data.nik === "string" ? data.nik : "";
  return {
    ...serializeUmkmPublic(docId, data),
    nik,
    foto_ktp_url: (data.foto_ktp_url as string) || "",
    has_ktp: Boolean(data.has_ktp || data.foto_ktp_url),
    owner_uid: (data.owner_uid as string) || "",
    verified_by: (data.verified_by as string) || "",
  };
}

export async function generateNextSequentialCode(
  collectionName: "umkm" | "pengaduan",
  prefix: "MKW" | "ADU"
): Promise<string> {
  const db = getAdminDb();
  const year = new Date().getFullYear();
  const counterRef = db.collection("counters").doc(`${collectionName}_${year}`);

  // Determine current baseline from existing collection count so count + 1 is accurate
  const countSnap = await db.collection(collectionName).count().get();
  const existingCount = countSnap.data().count;

  const nextSeq = await db.runTransaction(async (tx) => {
    const snap = await tx.get(counterRef);
    const currentSeq = snap.exists ? Number(snap.data()?.seq || 0) : 0;
    const candidate = Math.max(currentSeq, existingCount) + 1;
    tx.set(counterRef, { seq: candidate }, { merge: true });
    return candidate;
  });

  // Guarantee uniqueness if docId already exists
  let seq = nextSeq;
  while (true) {
    const code = `${prefix}-${year}-${String(seq).padStart(4, "0")}`;
    const existing = await db.collection(collectionName).doc(code).get();
    if (!existing.exists) {
      if (seq !== nextSeq) {
        await counterRef.set({ seq }, { merge: true });
      }
      return code;
    }
    seq += 1;
  }
}

export async function getPortalStats(): Promise<{
  stats: PortalStats;
  configured: boolean;
}> {
  if (!isFirebaseAdminConfigured) {
    return {
      configured: false,
      stats: {
        totalUmkm: 0,
        umkmTerverifikasi: 0,
        umkmMenunggu: 0,
        umkmPerbaikan: 0,
        totalKoperasi: 0,
        koperasiAktif: 0,
        totalPengaduan: 0,
        pengaduanBaru: 0,
        pengaduanSelesai: 0,
      },
    };
  }

  const db = getAdminDb();
  const [
    totalUmkmSnap,
    verifSnap,
    menungguSnap,
    perbaikanSnap,
    totalKoperasiSnap,
    koperasiAktifSnap,
    totalPengaduanSnap,
    pengaduanBaruSnap,
    pengaduanSelesaiSnap,
  ] = await Promise.all([
    db.collection("umkm").count().get(),
    db.collection("umkm").where("status", "==", "TERVERIFIKASI").count().get(),
    db.collection("umkm").where("status", "==", "MENUNGGU_VERIFIKASI").count().get(),
    db.collection("umkm").where("status", "==", "BUTUH_PERBAIKAN").count().get(),
    db.collection("koperasi").count().get(),
    db.collection("koperasi").where("status", "==", "AKTIF").count().get(),
    db.collection("pengaduan").count().get(),
    db.collection("pengaduan").where("status", "==", "BARU").count().get(),
    db.collection("pengaduan").where("status", "==", "SELESAI").count().get(),
  ]);

  return {
    configured: true,
    stats: {
      totalUmkm: totalUmkmSnap.data().count,
      umkmTerverifikasi: verifSnap.data().count,
      umkmMenunggu: menungguSnap.data().count,
      umkmPerbaikan: perbaikanSnap.data().count,
      totalKoperasi: totalKoperasiSnap.data().count,
      koperasiAktif: koperasiAktifSnap.data().count,
      totalPengaduan: totalPengaduanSnap.data().count,
      pengaduanBaru: pengaduanBaruSnap.data().count,
      pengaduanSelesai: pengaduanSelesaiSnap.data().count,
    },
  };
}

export async function getLatestVerifiedUmkm(limitCount = 6): Promise<Umkm[]> {
  if (!isFirebaseAdminConfigured) return [];
  try {
    const snap = await getAdminDb()
      .collection("umkm")
      .where("status", "==", "TERVERIFIKASI")
      .orderBy("created_at", "desc")
      .limit(limitCount)
      .get();

    return snap.docs.map((d) => serializeUmkmPublic(d.id, d.data()));
  } catch {
    // Fallback without composite index if index not created yet
    const snap = await getAdminDb()
      .collection("umkm")
      .where("status", "==", "TERVERIFIKASI")
      .limit(limitCount)
      .get();
    return snap.docs.map((d) => serializeUmkmPublic(d.id, d.data()));
  }
}

export async function getPublicKoperasi(): Promise<Koperasi[]> {
  if (!isFirebaseAdminConfigured) return [];
  const snap = await getAdminDb().collection("koperasi").limit(50).get();
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      nama_koperasi: data.nama_koperasi || "",
      nomor_badan_hukum: data.nomor_badan_hukum || "",
      ketua: data.ketua || "",
      jumlah_anggota: Number(data.jumlah_anggota || 0),
      distrik: data.distrik || "",
      alamat: data.alamat || "",
      status: data.status || "AKTIF",
      is_sample: Boolean(data.is_sample),
      created_at: toIsoString(data.created_at),
      updated_at: toIsoString(data.updated_at),
    };
  });
}

export async function getPublishedBerita(limitCount = 6): Promise<BeritaAgenda[]> {
  if (!isFirebaseAdminConfigured) return [];
  try {
    const snap = await getAdminDb()
      .collection("berita_agenda")
      .where("published", "==", true)
      .limit(limitCount)
      .get();
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        judul: data.judul || "",
        ringkasan: data.ringkasan || "",
        isi: data.isi || "",
        tipe: data.tipe || "BERITA",
        tanggal_kegiatan: data.tanggal_kegiatan || "",
        lokasi: data.lokasi || "",
        published: Boolean(data.published),
        created_at: toIsoString(data.created_at),
      };
    });
  } catch {
    return [];
  }
}
