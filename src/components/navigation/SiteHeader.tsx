"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, User, X, ChevronDown, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { assetPath } from "@/lib/utils/paths";

const MEGA_MENU_DATA = {
  shop: {
    label: "Shop All",
    columns: [
      {
        heading: "By Category",
        links: [
          { label: "Face Serums", href: "/shop?category=cat-serums" },
          { label: "Sunscreens", href: "/shop?category=cat-sunscreens" },
          { label: "Moisturizers", href: "/shop?category=cat-moisturizers" },
          { label: "Cleansers", href: "/shop?category=cat-cleansers" },
          { label: "Lip Care", href: "/shop?category=cat-lip-balms" },
          { label: "Masks, Toners & Mists", href: "/shop?category=cat-masks-toners" },
          { label: "Routines & Combos", href: "/shop?category=cat-combos" },
        ],
      },
      {
        heading: "Featured Collections",
        links: [
          { label: "Bestsellers", href: "/collections/bestsellers" },
          { label: "New Launches", href: "/collections/new-launch" },
          { label: "Glow & Pigmentation", href: "/collections/glow-range" },
          { label: "Barrier & Hydration", href: "/collections/hydrating-range" },
        ],
      },
      {
        heading: "Curated Routines",
        links: [
          { label: "AM Glow & Protect", href: "/routines/am-glow-essentials" },
          { label: "PM Cellular Reset", href: "/routines/pm-barrier-reset" },
        ],
      },
    ],
  },
  concerns: {
    label: "Concerns",
    columns: [
      {
        heading: "Skin Concerns",
        links: [
          { label: "Dark Spots & Pigmentation", href: "/concerns/dark-spots-pigmentation" },
          { label: "Dry & Compromised Barrier", href: "/concerns/dry-to-very-dry-skin" },
          { label: "Oily & Acne-Prone Skin", href: "/concerns/oily-acne-prone-skin" },
          { label: "Aging & Skin Support", href: "/concerns/aging-skin-support" },
        ],
      },
      {
        heading: "Key Actives",
        links: [
          { label: "Vitamin C + Ferulic", href: "/ingredients/vitamin-c" },
          { label: "Ceramide-Peptide", href: "/ingredients/ceramides" },
          { label: "Tranexamic & Kojic", href: "/ingredients/tranexamic-acid" },
          { label: "0.1% Retinaldehyde", href: "/ingredients/retinal" },
          { label: "Fermented Rice Water", href: "/ingredients/fermented-rice-water" },
        ],
      },
    ],
  },
};

export function SiteHeader() {
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { user } = useAuth();
  const [activeMenu, setActiveMenu] = useState<"shop" | "concerns" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      className={`sticky top-0 z-[var(--z-header)] border-b border-[var(--color-border-subtle)] bg-white/95 backdrop-blur-md transition-shadow ${
        scrolled ? "shadow-sm" : ""
      }`}
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="container-editorial flex h-16 items-center justify-between gap-4">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Brand Wordmark */}
        <Link href="/" aria-label="HYPHEN Home" className="flex items-center">
          <Image
            src={assetPath("/assets/brand/logo/wordmark.svg")}
            alt="HYPHEN"
            width={136}
            height={30}
            priority
            className="h-6 w-auto sm:h-7"
          />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          <button
            type="button"
            onMouseEnter={() => setActiveMenu("shop")}
            onClick={() => setActiveMenu((m) => (m === "shop" ? null : "shop"))}
            aria-expanded={activeMenu === "shop"}
            className="inline-flex items-center gap-1 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#121212] hover:text-[var(--color-accent-slate-dark)]"
          >
            Shop <ChevronDown className="h-3.5 w-3.5" />
          </button>

          <Link
            href="/collections/bestsellers"
            onMouseEnter={() => setActiveMenu(null)}
            className="py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#121212] hover:text-[var(--color-accent-slate-dark)]"
          >
            Bestsellers
          </Link>

          <button
            type="button"
            onMouseEnter={() => setActiveMenu("concerns")}
            onClick={() => setActiveMenu((m) => (m === "concerns" ? null : "concerns"))}
            aria-expanded={activeMenu === "concerns"}
            className="inline-flex items-center gap-1 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#121212] hover:text-[var(--color-accent-slate-dark)]"
          >
            Concerns & Actives <ChevronDown className="h-3.5 w-3.5" />
          </button>

          <Link
            href="/routines/am-glow-essentials"
            onMouseEnter={() => setActiveMenu(null)}
            className="py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#121212] hover:text-[var(--color-accent-slate-dark)]"
          >
            Routines
          </Link>

          <Link
            href="/editorial"
            onMouseEnter={() => setActiveMenu(null)}
            className="py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#121212] hover:text-[var(--color-accent-slate-dark)]"
          >
            Skin School
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Search products"
            className="inline-flex h-11 w-11 items-center justify-center text-[#121212] hover:bg-[var(--color-bg-secondary)]"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            href={user ? "/account" : "/account"}
            aria-label={user ? "Customer account" : "Sign in"}
            className="inline-flex h-11 w-11 items-center justify-center text-[#121212] hover:bg-[var(--color-bg-secondary)]"
          >
            <User className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag (${itemCount} items)`}
            data-testid="cart-trigger"
            className="relative inline-flex h-11 items-center gap-1.5 px-2.5 text-[#121212] hover:bg-[var(--color-bg-secondary)]"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-xs font-semibold tabular-nums">{itemCount}</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      {activeMenu && (
        <div className="hidden border-t border-[var(--color-border-subtle)] bg-white py-8 shadow-lg md:block">
          <div className="container-editorial grid grid-cols-4 gap-8">
            {MEGA_MENU_DATA[activeMenu].columns.map((col) => (
              <div key={col.heading}>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                  {col.heading}
                </p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setActiveMenu(null)}
                        className="text-sm text-[#121212] hover:text-[var(--color-accent-slate-dark)] hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="relative overflow-hidden border border-[var(--color-border-subtle)] bg-[var(--color-bg-clinical)]">
              <div className="relative aspect-[5/4] w-full">
                <Image
                  src={assetPath("/assets/brand/identity/mega-menu-banner.jpg")}
                  alt="HYPHEN Skincare Collection"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="bg-white p-4">
                <p className="font-display text-xs font-semibold uppercase tracking-wider text-[#121212]">
                  Science-Backed Actives
                </p>
                <Link
                  href="/shop"
                  onClick={() => setActiveMenu(null)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
                >
                  Explore all 68 formulas <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="border-t border-[var(--color-border-subtle)] bg-white py-4 shadow-md">
          <form
            onSubmit={handleSearchSubmit}
            className="container-editorial flex items-center gap-3"
          >
            <Search className="h-4 w-4 text-[var(--color-ink-muted)]" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search serums, SPF 70, Vitamin C, ceramides, pigmentation..."
              className="flex-1 bg-transparent py-2 text-sm text-[#121212] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#121212] px-5 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#2a2a2a]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-2 text-[var(--color-ink-muted)] hover:text-[#121212]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[var(--z-drawer)] flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-4">
              <span className="font-display text-base font-semibold tracking-[0.2em]">
                HYPHEN
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--color-ink-muted)]">
                  Shop
                </p>
                <ul className="space-y-3 text-sm font-medium">
                  <li><Link href="/shop" onClick={() => setMobileOpen(false)}>All Products</Link></li>
                  <li><Link href="/collections/bestsellers" onClick={() => setMobileOpen(false)}>Bestsellers</Link></li>
                  <li><Link href="/collections/new-launch" onClick={() => setMobileOpen(false)}>New Launches</Link></li>
                  <li><Link href="/collections/glow-range" onClick={() => setMobileOpen(false)}>Glow & Pigmentation</Link></li>
                  <li><Link href="/collections/hydrating-range" onClick={() => setMobileOpen(false)}>Barrier & Hydration</Link></li>
                </ul>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--color-ink-muted)]">
                  Discover
                </p>
                <ul className="space-y-3 text-sm font-medium">
                  <li><Link href="/concerns/dark-spots-pigmentation" onClick={() => setMobileOpen(false)}>Shop by Concern</Link></li>
                  <li><Link href="/ingredients/vitamin-c" onClick={() => setMobileOpen(false)}>Key Ingredients</Link></li>
                  <li><Link href="/routines/am-glow-essentials" onClick={() => setMobileOpen(false)}>AM & PM Routines</Link></li>
                  <li><Link href="/editorial" onClick={() => setMobileOpen(false)}>Skin School</Link></li>
                </ul>
              </div>

              <div className="border-t border-[var(--color-border-subtle)] pt-4">
                <ul className="space-y-3 text-sm">
                  <li><Link href="/account" onClick={() => setMobileOpen(false)}>My Account</Link></li>
                  <li><Link href="/orders" onClick={() => setMobileOpen(false)}>Track Orders</Link></li>
                  <li><Link href="/admin" onClick={() => setMobileOpen(false)}>Admin Console</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
