"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { logPromoEmail } from "@/lib/firebase/firestore-sync";
import { assetPath } from "@/lib/utils/paths";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setStatus("error");
      return;
    }
    setStatus("submitting");
    await logPromoEmail(cleanEmail, "footer-newsletter");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      if (res.ok || res.status === 404 || res.status === 405) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("done");
      setEmail("");
    }
  };

  return (
    <footer className="mt-auto border-t border-[var(--color-border-subtle)] bg-[#141414] text-white">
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
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle. Clean, 100% Vegan, PETA certified, Zero Plastic Footprint.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6">
              <label
                htmlFor="footer-newsletter"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d8f151]"
              >
                Join Skin School Dispatch
              </label>
              <div className="mt-2.5 flex overflow-hidden rounded-full border border-white/25 bg-white/8 p-1">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  aria-label="Subscribe to newsletter"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)] disabled:opacity-60"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {status === "done" && (
                <p className="mt-2 text-xs text-[#d8f151]">
                  Subscribed. Welcome to Skin School.
                </p>
              )}
              {status === "error" && (
                <p className="mt-2 text-xs text-rose-400">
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
                <li><Link href="/shop" className="hover:text-[#d8f151]">All Products</Link></li>
                <li><Link href="/collections/bestsellers" className="hover:text-[#d8f151]">Bestsellers</Link></li>
                <li><Link href="/collections/sunscreens" className="hover:text-[#d8f151]">Sunscreens SPF 50+ / 70+</Link></li>
                <li><Link href="/collections/lip-balms" className="hover:text-[#d8f151]">Peptide Lip Balms</Link></li>
                <li><Link href="/collections/ceramide-barrier-care" className="hover:text-[#d8f151]">Ceramide Barrier Care</Link></li>
                <li><Link href="/collections/combos-gift-kits" className="hover:text-[#d8f151]">Combos &amp; Gift Kits</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                Discover
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li><Link href="/concerns/dark-spots-pigmentation" className="hover:text-[#d8f151]">Dark Spots</Link></li>
                <li><Link href="/concerns/dry-to-very-dry-skin" className="hover:text-[#d8f151]">Dry &amp; Barrier Care</Link></li>
                <li><Link href="/ingredients/vitamin-c" className="hover:text-[#d8f151]">Vitamin C Guide</Link></li>
                <li><Link href="/routines/am-glow-essentials" className="hover:text-[#d8f151]">AM &amp; PM Routines</Link></li>
                <li><Link href="/editorial" className="hover:text-[#d8f151]">Skin School</Link></li>
                <li><Link href="/wishlist" className="hover:text-[#d8f151]">Wishlist</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                Support &amp; Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                <li><Link href="/about" className="hover:text-[#d8f151]">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-[#d8f151]">Contact Support</Link></li>
                <li><Link href="/orders" className="hover:text-[#d8f151]">Track Order</Link></li>
                <li><Link href="/policies/shipping-policy" className="hover:text-[#d8f151]">Shipping &amp; Returns</Link></li>
                <li><Link href="/policies/privacy-policy" className="hover:text-[#d8f151]">Privacy Policy</Link></li>
                <li><Link href="/policies/terms-conditions" className="hover:text-[#d8f151]">Terms &amp; Conditions</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} HYPHEN Skincare Platform. Pending written authorization for shophyphen.in launch.</p>
          <div className="flex gap-6">
            <a href="/sitemap.xml" className="hover:text-white">Sitemap</a>
            <a href="/image-sitemap.xml" className="hover:text-white">Image Sitemap</a>
            <a href="/merchant-feed.xml" className="hover:text-white">Merchant Feed</a>
            <a href="/llms.txt" className="hover:text-white">LLMs Index</a>
            <Link href="/admin" className="hover:text-white">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
