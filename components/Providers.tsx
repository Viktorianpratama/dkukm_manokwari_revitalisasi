"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, isFirebaseClientConfigured } from "@/lib/firebase-client";
import type { AdminUser, CitizenUser } from "@/lib/types";

interface LiteModeContextType {
  liteMode: boolean;
  toggleLiteMode: () => void;
}

const LiteModeContext = createContext<LiteModeContextType>({
  liteMode: false,
  toggleLiteMode: () => {},
});

export function useLiteMode() {
  return useContext(LiteModeContext);
}

interface AuthContextType {
  user: User | null;
  adminProfile: AdminUser | null;
  citizenProfile: CitizenUser | null;
  loading: boolean;
  refreshProfile: (overrideUser?: User | null) => Promise<void>;
  setAdminProfileDirect: (admin: AdminUser | null) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  adminProfile: null,
  citizenProfile: null,
  loading: true,
  refreshProfile: async () => {},
  setAdminProfileDirect: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [liteMode, setLiteMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [citizenProfile, setCitizenProfile] = useState<CitizenUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("liteMode");
      if (saved === "true") {
        setLiteMode(true);
        document.documentElement.classList.add("lite-mode");
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const toggleLiteMode = () => {
    setLiteMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("liteMode", String(next));
      } catch {
        // ignore
      }
      if (next) {
        document.documentElement.classList.add("lite-mode");
      } else {
        document.documentElement.classList.remove("lite-mode");
      }
      return next;
    });
  };

  const loadProfiles = async (firebaseUser: User | null) => {
    // 1. Cek sesi admin via server API (cepat lewat IPv4 REST, tidak tergantung WebChannel client)
    try {
      const headers: Record<string, string> = {};
      if (firebaseUser) {
        const token = await firebaseUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch("/api/auth/session", { headers });
      if (res.ok) {
        const data = await res.json();
        setAdminProfile(data.admin || null);
      } else {
        setAdminProfile(null);
      }
    } catch {
      setAdminProfile(null);
    }

    // 2. Cek profil pelaku UMKM jika user login
    if (!firebaseUser || !isFirebaseClientConfigured || !db) {
      setCitizenProfile(null);
      return;
    }

    try {
      const userSnap = await Promise.race([
        getDoc(doc(db, "users", firebaseUser.uid)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      if (userSnap && userSnap.exists()) {
        const u = userSnap.data();
        setCitizenProfile({
          uid: firebaseUser.uid,
          email: u.email || firebaseUser.email || "",
          nama: u.nama || firebaseUser.displayName || "Pelaku UMKM",
          no_hp: u.no_hp || "",
          distrik: u.distrik || "",
          role: "pelaku_umkm",
          created_at: u.created_at?.toDate?.()?.toISOString?.() || "",
        });
      } else {
        setCitizenProfile(null);
      }
    } catch {
      setCitizenProfile(null);
    }
  };

  useEffect(() => {
    if (!isFirebaseClientConfigured || !auth) {
      loadProfiles(null).finally(() => setLoading(false));
      return;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await loadProfiles(firebaseUser);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LiteModeContext.Provider value={{ liteMode, toggleLiteMode }}>
        <AuthContext.Provider
          value={{
            user,
            adminProfile,
            citizenProfile,
            loading,
            refreshProfile: (overrideUser?: User | null) =>
              loadProfiles(overrideUser !== undefined ? overrideUser : user),
            setAdminProfileDirect: setAdminProfile,
          }}
        >
          {children}
        </AuthContext.Provider>
      </LiteModeContext.Provider>
    </QueryClientProvider>
  );
}
