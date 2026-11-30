/**
 * Script Bootstrap Akun Multi-Role & Seed Awal untuk DKUKM Manokwari
 * Jalankan setelah mengisi .env.local:
 *   node scripts/bootstrap-accounts.mjs
 */

import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, initializeFirestore } from "firebase-admin/firestore";

dns.setDefaultResultOrder("ipv4first");

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("ERROR: File .env.local tidak ditemukan. Salin .env.example ke .env.local dan isi kredensial Firebase Anda terlebih dahulu.");
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey || privateKey.includes("ISI_PRIVATE_KEY")) {
  console.error("ERROR: Variabel FIREBASE_ADMIN_* di .env.local belum diisi lengkap.");
  process.exit(1);
}

const app = !getApps().length
  ? initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    })
  : getApps()[0];

const auth = getAuth(app);
const db = initializeFirestore(app, { preferRest: true });

const DEFAULT_ACCOUNTS = [
  {
    email: "superadmin@manokwarikab.go.id",
    password: process.env.BOOTSTRAP_ADMIN_PASSWORD || "DkukmManokwari2026!",
    nama: "Kepala Bidang UKM (Super Admin)",
    role: "super_admin",
    collection: "admins",
  },
  {
    email: "admin@manokwarikab.go.id",
    password: process.env.BOOTSTRAP_ADMIN_PASSWORD || "DkukmManokwari2026!",
    nama: "Staf Verifikator DKUKM",
    role: "admin",
    collection: "admins",
  },
  {
    email: "petugas@manokwarikab.go.id",
    password: process.env.BOOTSTRAP_ADMIN_PASSWORD || "DkukmManokwari2026!",
    nama: "Petugas Layanan & Pengaduan",
    role: "petugas",
    collection: "admins",
  },
  {
    email: "mama.ani@umkm-manokwari.id",
    password: process.env.BOOTSTRAP_USER_PASSWORD || "UmkmManokwari2026!",
    nama: "Ani Wondiwoy (Pelaku UMKM)",
    role: "pelaku_umkm",
    collection: "users",
  },
];

async function upsertAccount(acc) {
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(acc.email);
    await auth.updateUser(userRecord.uid, {
      displayName: acc.nama,
      password: acc.password,
    });
    console.log(`[UPDATE] Auth user ${acc.email} (${userRecord.uid})`);
  } catch {
    userRecord = await auth.createUser({
      email: acc.email,
      password: acc.password,
      displayName: acc.nama,
      emailVerified: true,
    });
    console.log(`[CREATE] Auth user ${acc.email} (${userRecord.uid})`);
  }

  if (acc.collection === "admins") {
    await db.collection("admins").doc(userRecord.uid).set(
      {
        email: acc.email,
        nama: acc.nama,
        role: acc.role,
        aktif: true,
        created_at: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  } else {
    await db.collection("users").doc(userRecord.uid).set(
      {
        email: acc.email,
        nama: acc.nama,
        no_hp: "081234567890",
        distrik: "Manokwari Barat",
        role: "pelaku_umkm",
        created_at: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
}

(async () => {
  console.log("=== Bootstrap Multi-Akun DKUKM Manokwari ===");
  for (const acc of DEFAULT_ACCOUNTS) {
    await upsertAccount(acc);
  }
  console.log("Selesai! Akun admin & pelaku UMKM siap digunakan.");
  process.exit(0);
})().catch((err) => {
  console.error("Bootstrap gagal:", err);
  process.exit(1);
});
