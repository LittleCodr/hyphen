"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";

export default function AccountPage() {
  const { user, loading, signIn, signUp, signOut, firebaseReady } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signIn(email, password);
        toast("Signed in successfully.", "success");
      } else {
        await signUp(name, email, password);
        toast("Account created.", "success");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Authentication failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container-editorial py-16 text-sm">Loading account...</div>;
  }

  if (user) {
    return (
      <div className="container-editorial py-12 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-slate-dark)]">
              Customer Profile
            </p>
            <h1 className="mt-1 font-display text-3xl font-medium">
              Welcome, {user.displayName || user.email}
            </h1>
            <p className="text-sm text-[var(--color-ink-secondary)]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            className="border border-[#121212] px-5 py-2.5 text-xs font-medium uppercase tracking-wider hover:bg-[#121212] hover:text-white"
          >
            Sign Out
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <Link
            href="/orders"
            className="border border-[var(--color-border-subtle)] bg-white p-6 hover:border-[#121212]"
          >
            <h2 className="font-display text-base font-medium">Order History & Tracking</h2>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              View recent orders, payment status, and GST invoice breakdown.
            </p>
          </Link>
          <Link
            href="/shop"
            className="border border-[var(--color-border-subtle)] bg-white p-6 hover:border-[#121212]"
          >
            <h2 className="font-display text-base font-medium">Explore Catalogue</h2>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              Shop serums, sunscreens, and barrier care formulas.
            </p>
          </Link>
          {user.isAdmin && (
            <Link
              href="/admin"
              className="border border-[#121212] bg-[var(--color-bg-clinical)] p-6"
            >
              <h2 className="font-display text-base font-medium">Admin Console</h2>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Manage products, inventory, orders, and Merchant Center diagnostics.
              </p>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container-editorial py-14">
      <div className="mx-auto max-w-md border border-[var(--color-border-subtle)] bg-white p-8">
        <h1 className="font-display text-2xl font-medium">
          {mode === "signin" ? "Sign In" : "Create Account"}
        </h1>
        {!firebaseReady && (
          <p className="mt-2 bg-[var(--color-bg-clinical)] p-3 text-xs text-[var(--color-ink-secondary)]">
            Running in local development auth mode (configure Firebase keys in .env.local for live Firebase Auth).
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full border border-[var(--color-border-strong)] px-3 py-2.5 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[var(--color-border-strong)] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[var(--color-border-strong)] px-3 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#121212] py-3.5 text-xs font-medium uppercase tracking-wider text-white"
          >
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
          className="mt-4 text-xs text-[var(--color-ink-secondary)] underline"
        >
          {mode === "signin"
            ? "New customer? Create an account"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
