"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAdmin: boolean;
}

interface AuthContextValue {
  user: AuthUserSummary | null;
  loading: boolean;
  firebaseReady: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseReady = isFirebaseClientConfigured();

  useEffect(() => {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      // Check local session cookie fallback for development when Firebase keys are absent
      const raw = typeof window !== "undefined" ? sessionStorage.getItem("hyphen_dev_user") : null;
      if (raw) {
        try {
          setUser(JSON.parse(raw) as AuthUserSummary);
        } catch {
          // ignore
        }
      }
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        const tokenResult = await fbUser.getIdTokenResult();
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          isAdmin: Boolean(tokenResult.claims.admin),
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const signIn = async (email: string, password: string) => {
    const auth = getFirebaseClientAuth();
    if (auth) {
      await signInWithEmailAndPassword(auth, email, password);
      return;
    }
    // Local dev session fallback when Firebase Auth keys are not configured
    const devUser: AuthUserSummary = {
      uid: `dev_${email.replace(/[^a-z0-9]/gi, "_")}`,
      email,
      displayName: email.split("@")[0] ?? "Customer",
      isAdmin: email.toLowerCase().includes("admin"),
    };
    sessionStorage.setItem("hyphen_dev_user", JSON.stringify(devUser));
    setUser(devUser);
  };

  const signUp = async (name: string, email: string, password: string) => {
    const auth = getFirebaseClientAuth();
    if (auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      return;
    }
    const devUser: AuthUserSummary = {
      uid: `dev_${email.replace(/[^a-z0-9]/gi, "_")}`,
      email,
      displayName: name,
      isAdmin: false,
    };
    sessionStorage.setItem("hyphen_dev_user", JSON.stringify(devUser));
    setUser(devUser);
  };

  const signOut = async () => {
    const auth = getFirebaseClientAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
    sessionStorage.removeItem("hyphen_dev_user");
    setUser(null);
  };

  const getIdToken = async (): Promise<string | null> => {
    if (firebaseUser) return firebaseUser.getIdToken();
    return null;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, firebaseReady, signIn, signUp, signOut, getIdToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
