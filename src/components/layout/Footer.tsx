"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { assetPath } from "@/lib/utils/paths";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) setEmail("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer className="mt-auto border-t border-[var(--color-border-subtle)] bg-[#121212] text-white">
      <div className="container-editorial py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="HYPHEN Home" className="inline-block">
              <Image
                src={assetPath("/assets/brand/logo/wordmark.svg")}
                alt="HYPHEN"
                width={140}
                height={30}
                className="h-7 w-auto brightness-0 invert"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle. Clean, 100% Vegan, PETA certified, Zero Plastic Footprint.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6">
              <label
                htmlFor="footer-newsletter"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60"
              >
                Join Skin School Dispatch
              </label>
              <div className="mt-2 flex border border-white/25 bg-white/5">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/45 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  aria-label="Subscribe to newsletter"
                  className="flex items-center justify-center bg-white px-4 text-[#121212] hover:bg-white/90 disabled:opacity-60"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {status === "done" && (
                <p className="mt-2 text-xs text-emerald-400">
                  Subscribed. Welcome to Skin School.
                </p>
              )}
              {status === "error" && (
                <p className="mt-2 text-xs text-red-400">
                  Please enter a valid email address.
                </p>
              )}
            </form>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li><Link href="/shop" className="hover:text-white">All Products</Link></li>
                <li><Link href="/collections/bestsellers" className="hover:text-white">Bestsellers</Link></li>
                <li><Link href="/collections/new-launch" className="hover:text-white">New Launches</Link></li>
                <li><Link href="/collections/glow-range" className="hover:text-white">Glow & Pigmentation</Link></li>
                <li><Link href="/collections/hydrating-range" className="hover:text-white">Barrier & Hydration</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                Discover
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li><Link href="/concerns/dark-spots-pigmentation" className="hover:text-white">Dark Spots</Link></li>
                <li><Link href="/concerns/dry-to-very-dry-skin" className="hover:text-white">Dry & Barrier Care</Link></li>
                <li><Link href="/ingredients/vitamin-c" className="hover:text-white">Vitamin C Guide</Link></li>
                <li><Link href="/routines/am-glow-essentials" className="hover:text-white">AM & PM Routines</Link></li>
                <li><Link href="/editorial" className="hover:text-white">Skin School</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                Support & Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li><Link href="/about" className="hover:text-white">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact Support</Link></li>
                <li><Link href="/orders" className="hover:text-white">Track Order</Link></li>
                <li><Link href="/policies/shipping-policy" className="hover:text-white">Shipping & Returns</Link></li>
                <li><Link href="/policies/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/policies/terms" className="hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Custom Skincare Commerce Platform (Reference Build — Pending HYPHEN Brand &amp; shophyphen.in Authorization).</p>
          <div className="flex gap-6">
            <Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link>
            <Link href="/api/feeds/google-shopping" className="hover:text-white">Merchant Feed</Link>
            <Link href="/admin" className="hover:text-white">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
