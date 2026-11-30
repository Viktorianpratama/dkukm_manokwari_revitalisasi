import dns from "node:dns";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

// Paksa urutan DNS IPv4 lebih dulu agar jaringan tanpa rute IPv6 tidak kena EHOSTUNREACH
dns.setDefaultResultOrder("ipv4first");

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const rawPrivateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

export const isFirebaseAdminConfigured = Boolean(
  projectId &&
    clientEmail &&
    rawPrivateKey &&
    !rawPrivateKey.includes("ISI_PRIVATE_KEY") &&
    rawPrivateKey.includes("BEGIN PRIVATE KEY")
);

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  if (!isFirebaseAdminConfigured) {
    throw new Error(
      "Firebase Admin SDK belum dikonfigurasi. Isi FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, dan FIREBASE_ADMIN_PRIVATE_KEY di .env.local."
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey: rawPrivateKey!.replace(/\\n/g, "\n"),
    }),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

let firestoreInstance: Firestore | null = null;

export function getAdminDb(): Firestore {
  if (firestoreInstance) return firestoreInstance;
  const app = getAdminApp();
  try {
    firestoreInstance = initializeFirestore(app, { preferRest: true });
  } catch {
    firestoreInstance = getFirestore(app);
  }
  return firestoreInstance;
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminStorage(): Storage {
  return getStorage(getAdminApp());
}

export const adminDb = isFirebaseAdminConfigured
  ? getAdminDb()
  : (null as unknown as Firestore);
