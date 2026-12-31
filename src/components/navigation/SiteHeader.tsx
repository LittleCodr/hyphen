"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useFlyToCart } from "@/components/interactions/FlyToCart";
import { OriginMenu } from "@/components/interactions/OriginMenu";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { VERIFIED_PRODUCTS } from "@/data/verified-catalogue.generated";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";

const MEGA_MENU_DATA = {
  shop: {
    columns: [
      {
        heading: "By Category",
        links: [
          { label: "Face Serums", href: "/collections/face-serums" },
          { label: "Sunscreens (SPF 50+ / 70+)", href: "/collections/sunscreens" },
          { label: "Moisturizers", href: "/collections/moisturizers" },
          { label: "Cleansers", href: "/collections/cleansers" },
          { label: "Peptide Lip Balms", href: "/collections/lip-balms" },
          { label: "Masks, Toners & Mists", href: "/collections/masks-toners-mists" },
          { label: "Combos & Gift Kits", href: "/collections/combos-gift-kits" },
          { label: "Body Care", href: "/collections/body-care" },
        ],
      },
      {
        heading: "Curated Collections",
        links: [
          { label: "Bestsellers", href: "/collections/bestsellers" },
          { label: "New Launches", href: "/collections/new-launch" },
          { label: "Glow & Pigmentation", href: "/collections/glow-range" },
          { label: "Hydration Essentials", href: "/collections/hydrating-range" },
          { label: "Ceramide Barrier Care", href: "/collections/ceramide-barrier-care" },
        ],
      },
    ],
    featuredSlugs: [
      "barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml",
      "10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested",
    ],
  },
  concerns: {
    columns: [
      {
        heading: "Skin Concerns",
        links: [
          { label: "Dark Spots & Pigmentation", href: "/concerns/dark-spots-pigmentation" },
          { label: "Dry to Very Dry Skin", href: "/concerns/dry-to-very-dry-skin" },
          { label: "Oily & Acne-Prone Skin", href: "/concerns/oily-acne-prone-skin" },
          { label: "Aging & Skin Support", href: "/concerns/aging-skin-support" },
          { label: "Sensitive Skin", href: "/concerns/sensitive-skin" },
        ],
      },
      {
        heading: "Key Actives",
        links: [
          { label: "Vitamin C + Ferulic", href: "/ingredients/vitamin-c" },
          { label: "Ceramide-Peptide", href: "/ingredients/ceramides" },
          { label: "Niacinamide & Arbutin", href: "/ingredients/niacinamide-alpha-arbutin" },
          { label: "Peptides & Squalane", href: "/ingredients/peptides-squalane" },
          { label: "Cica & Panthenol", href: "/ingredients/cica-panthenol" },
          { label: "Salicylic & AHA/BHA", href: "/ingredients/salicylic-acid-aha-bha" },
          { label: "Tranexamic & Kojic", href: "/ingredients/tranexamic-acid" },
          { label: "Encapsulated Retinal", href: "/ingredients/retinal" },
          { label: "Fermented Rice Water", href: "/ingredients/fermented-rice-water" },
        ],
      },
    ],
    featuredSlugs: [
      "dual-phasic-advance-de-pigmentation-serum-30ml",
      "0-1-retinal-reset-serum-pro-advanced",
    ],
  },
};

export function SiteHeader() {
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { registerTarget } = useFlyToCart();
  const { user } = useAuth();
  const { productIds: wishlistIds } = useWishlist();

  const [activeMenu, setActiveMenu] = useState<"shop" | "concerns" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const capsuleRef = useRef<HTMLDivElement>(null);
  const prevScrolledRef = useRef(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const searchBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 28;
      setScrolled(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bouncy shrink/expand animation on scroll state transition
  useEffect(() => {
    if (prevScrolledRef.current === scrolled) return;
    prevScrolledRef.current = scrolled;

    if (prefersReducedMotion() || !capsuleRef.current) return;
    const { gsap } = getGsap();

    gsap.killTweensOf(capsuleRef.current);
    gsap.fromTo(
      capsuleRef.current,
      { scale: scrolled ? 1.015 : 0.985 },
      {
        scale: 1,
        duration: 0.48,
        ease: "back.out(2.1)",
        clearProps: "transform",
      }
    );
  }, [scrolled]);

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
      if (!prefersReducedMotion() && searchBarRef.current) {
        const { gsap } = getGsap();
        gsap.fromTo(
          searchBarRef.current,
          { opacity: 0, y: -10, scale: 0.985 },
          { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.4)" }
        );
      }
    }
  }, [searchOpen]);

  useEffect(() => {
    if (activeMenu && !prefersReducedMotion() && megaMenuRef.current) {
      const { gsap } = getGsap();
      gsap.fromTo(
        megaMenuRef.current,
        { opacity: 0, y: -12, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.4)" }
      );
    }
  }, [activeMenu]);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return VERIFIED_PRODUCTS.filter((p) => p.isBestseller).slice(0, 4);
    return VERIFIED_PRODUCTS.filter((p) =>
      `${p.name} ${p.subtitle} ${p.productType}`.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      className="sticky top-0 z-[var(--z-header)] px-3 pt-2.5 pb-1 transition-all duration-300 sm:px-6"
      onMouseLeave={() => setActiveMenu(null)}
    >
      {/* Floating Capsule Navbar */}
      <div
        ref={capsuleRef}
        className={`mx-auto flex items-center justify-between gap-3 rounded-full border transition-all duration-300 ${
          scrolled
            ? "h-13 max-w-[1140px] border-[#121212]/12 bg-[#FFFDF8]/95 px-4 shadow-[0_14px_34px_rgba(18,18,18,0.1)] backdrop-blur-md sm:px-6"
            : "h-16 max-w-[1380px] border-[var(--color-border-subtle)] bg-white/95 px-4 shadow-[var(--shadow-soft)] backdrop-blur-md sm:px-7"
        }`}
      >
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Brand Wordmark */}
        <Link href="/" aria-label="HYPHEN Home" className="flex items-center">
          <Image
            src={assetPath("/assets/brand/logo/wordmark.svg")}
            alt="HYPHEN"
            width={136}
            height={30}
            priority
            className={`w-auto transition-all duration-300 ${
              scrolled ? "h-5 sm:h-5.5" : "h-6 sm:h-6.5"
            }`}
          />
        </Link>

        {/* Desktop Nav Pills */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <button
            type="button"
            onMouseEnter={() => setActiveMenu("shop")}
            onClick={() => setActiveMenu((m) => (m === "shop" ? null : "shop"))}
            aria-expanded={activeMenu === "shop"}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
              activeMenu === "shop"
                ? "bg-[#121212] text-[#d8f151]"
                : "text-[#121212] hover:bg-[var(--color-bg-secondary)]"
            }`}
          >
            Shop <ChevronDown className="h-3.5 w-3.5" />
          </button>

          <Link
            href="/collections/bestsellers"
            onMouseEnter={() => setActiveMenu(null)}
            className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#121212] transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            Bestsellers
          </Link>

          <button
            type="button"
            onMouseEnter={() => setActiveMenu("concerns")}
            onClick={() =>
              setActiveMenu((m) => (m === "concerns" ? null : "concerns"))
            }
            aria-expanded={activeMenu === "concerns"}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
              activeMenu === "concerns"
                ? "bg-[#121212] text-[#d8f151]"
                : "text-[#121212] hover:bg-[var(--color-bg-secondary)]"
            }`}
          >
            Concerns &amp; Actives <ChevronDown className="h-3.5 w-3.5" />
          </button>

          <Link
            href="/routines/am-glow-essentials"
            onMouseEnter={() => setActiveMenu(null)}
            className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#121212] transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            Routines
          </Link>

          <Link
            href="/editorial"
            onMouseEnter={() => setActiveMenu(null)}
            className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#121212] transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            Skin School
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveMenu(null);
              setSearchOpen((s) => !s);
            }}
            aria-label="Search products"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#121212] transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/wishlist"
            aria-label={`Wishlist (${wishlistIds.length} saved)`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#121212] transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            <Heart className="h-4 w-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-accent-pink)] px-1 text-[9px] font-bold text-[#121212]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Origin-aware menu: grows from this button, not from nowhere */}
          <OriginMenu
            align="end"
            trigger={({ open, toggle, ref }) => (
              <button
                ref={ref}
                type="button"
                onClick={toggle}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={user ? "Customer account" : "Sign in"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#121212] transition-colors hover:bg-[var(--color-bg-secondary)]"
              >
                <User className="h-4 w-4" />
              </button>
            )}
          >
            {[
              { href: "/account", label: user ? "My account" : "Sign in" },
              { href: "/orders", label: "My orders" },
              { href: "/wishlist", label: "Wishlist" },
              { href: "/contact", label: "Help & support" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-bg-well)] hover:text-[var(--color-ink-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </OriginMenu>

          <button
            ref={registerTarget}
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag (${itemCount} items)`}
            data-testid="cart-trigger"
            className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] px-2.5 text-[#121212] transition-colors hover:border-[#121212]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-accent-lime)] px-1.5 text-[11px] font-bold tabular-nums text-[#121212]">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Floating Capsule Mega Menu */}
      {activeMenu && (
        <div
          ref={megaMenuRef}
          className="mx-auto mt-2 hidden max-w-[1260px] rounded-3xl border border-[var(--color-border-subtle)] bg-[#FFFDF8] p-7 shadow-[var(--shadow-elevated)] md:block"
        >
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-5 grid grid-cols-2 gap-8">
              {MEGA_MENU_DATA[activeMenu].columns.map((col) => (
                <div key={col.heading}>
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
                    {col.heading}
                  </p>
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setActiveMenu(null)}
                          className="text-sm font-medium text-[#121212] transition-colors hover:text-[var(--color-accent-cobalt)]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="col-span-4 grid grid-cols-2 gap-4">
              {MEGA_MENU_DATA[activeMenu].featuredSlugs.map((slug) => {
                const prod = VERIFIED_PRODUCTS.find((p) => p.slug === slug);
                if (!prod) return null;
                const v = prod.variants[0];
                return (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    onClick={() => setActiveMenu(null)}
                    className="group rounded-2xl border border-[var(--color-border-subtle)] bg-white p-3 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--color-bg-well)]">
                      {prod.image.url && (
                        <Image
                          src={assetPath(prod.image.url)}
                          alt={prod.name}
                          fill
                          sizes="180px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-xs font-semibold text-[#121212]">
                      {prod.name}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--color-accent-cobalt)]">
                      {v ? formatINR(v.pricePaise) : ""}
                    </p>
                  </Link>
                );
              })}
            </div>

            <div className="col-span-3 overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-warm)]">
              <div className="relative aspect-[5/4] w-full">
                <Image
                  src={assetPath("/assets/brand/identity/mega-menu-banner.jpg")}
                  alt="HYPHEN Skincare Collection"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-display text-xs font-semibold uppercase tracking-wider text-[#121212]">
                  Science-Backed Actives
                </p>
                <Link
                  href="/shop"
                  onClick={() => setActiveMenu(null)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)] px-4 py-1.5 text-[11px] font-bold text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
                >
                  Shop All 68 <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Capsule Search Overlay */}
      {searchOpen && (
        <div
          ref={searchBarRef}
          className="mx-auto mt-2 max-w-[1100px] rounded-3xl border border-[var(--color-border-subtle)] bg-[#FFFDF8] p-5 shadow-[var(--shadow-elevated)]"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-3 rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-2"
          >
            <Search className="h-4 w-4 text-[var(--color-ink-muted)]" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Vitamin C, SPF 70, Peptide Lip Balm, Retinal, Ceramides..."
              className="flex-1 bg-transparent py-1.5 text-sm text-[#121212] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--color-accent-lime)] px-5 py-2 text-xs font-semibold text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="rounded-full p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-bg-secondary)] hover:text-[#121212]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>

          {searchSuggestions.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                {searchQuery.trim() ? "Matching Formulas" : "Popular Searches"}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {searchSuggestions.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-2.5 hover:border-[#121212]"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--color-bg-well)]">
                      {prod.image.url && (
                        <Image
                          src={assetPath(prod.image.url)}
                          alt={prod.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#121212]">
                        {prod.name}
                      </p>
                      <p className="text-[11px] font-medium text-[var(--color-accent-cobalt)]">
                        {prod.variants[0] ? formatINR(prod.variants[0].pricePaise) : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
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
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col overflow-y-auto bg-[#FFFDF8] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-4">
              <Image
                src={assetPath("/assets/brand/logo/wordmark.svg")}
                alt="HYPHEN"
                width={110}
                height={24}
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 hover:bg-[var(--color-bg-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--color-accent-cobalt)]">
                  Shop
                </p>
                <ul className="space-y-3 text-sm font-medium">
                  <li><Link href="/shop" onClick={() => setMobileOpen(false)}>All Products (68)</Link></li>
                  <li><Link href="/collections/bestsellers" onClick={() => setMobileOpen(false)}>Bestsellers</Link></li>
                  <li><Link href="/collections/new-launch" onClick={() => setMobileOpen(false)}>New Launches</Link></li>
                  <li><Link href="/collections/glow-range" onClick={() => setMobileOpen(false)}>Glow &amp; Pigmentation</Link></li>
                  <li><Link href="/collections/hydrating-range" onClick={() => setMobileOpen(false)}>Hydration Essentials</Link></li>
                </ul>
              </div>

              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--color-accent-cobalt)]">
                  Discover
                </p>
                <ul className="space-y-3 text-sm font-medium">
                  <li><Link href="/concerns/dark-spots-pigmentation" onClick={() => setMobileOpen(false)}>Shop by Concern</Link></li>
                  <li><Link href="/ingredients/vitamin-c" onClick={() => setMobileOpen(false)}>Key Ingredients</Link></li>
                  <li><Link href="/routines/am-glow-essentials" onClick={() => setMobileOpen(false)}>AM &amp; PM Routines</Link></li>
                  <li><Link href="/editorial" onClick={() => setMobileOpen(false)}>Skin School</Link></li>
                </ul>
              </div>

              <div className="border-t border-[var(--color-border-subtle)] pt-4">
                <ul className="space-y-3 text-sm font-medium">
                  <li><Link href="/wishlist" onClick={() => setMobileOpen(false)}>Wishlist ({wishlistIds.length})</Link></li>
                  <li><Link href="/account" onClick={() => setMobileOpen(false)}>My Account</Link></li>
                  <li><Link href="/orders" onClick={() => setMobileOpen(false)}>Track Orders</Link></li>
                  <li><Link href="/about" onClick={() => setMobileOpen(false)}>Our Story</Link></li>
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
