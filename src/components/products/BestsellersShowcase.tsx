"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import type { Product } from "@/types/commerce";

const FLAGSHIP_SLUGS = [
  "barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml",
  "vitamin-infused-peptide-lip-balm-vanilla-10g",
  "dual-phasic-advance-de-pigmentation-serum-30ml",
  "0-1-retinal-reset-serum-pro-advanced",
];

export function BestsellersShowcase({ products }: { products: Product[] }) {
  const [page, setPage] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const hasPagedRef = useRef(false);

  const orderedProducts = useMemo(() => {
    const priorityMap = new Map(FLAGSHIP_SLUGS.map((slug, idx) => [slug, idx]));
    return [...products].sort((a, b) => {
      const pa = priorityMap.get(a.slug);
      const pb = priorityMap.get(b.slug);
      if (pa !== undefined && pb !== undefined) return pa - pb;
      if (pa !== undefined) return -1;
      if (pb !== undefined) return 1;
      return 0;
    });
  }, [products]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(orderedProducts.length / pageSize));
  const visible = orderedProducts.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    if (!hasPagedRef.current) {
      hasPagedRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !gridRef.current) return;
    const { gsap } = getGsap();
    gsap.fromTo(
      gridRef.current.children,
      { opacity: 0, y: 16, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.42,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
  }, [page]);

  return (
    <section className="relative overflow-hidden py-14 lg:py-20">
      {/* Subtle controlled lime organic glow behind top-right edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none -right-24 -top-20 absolute h-64 w-64 rounded-full bg-[var(--color-accent-lime)]/35 blur-3xl"
      />

      <div className="container-editorial relative">
        {/* Full-Width Editorial Section Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-cobalt)]">
              Most Repurchased
            </p>
            <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold leading-[1.1] text-[#121212]">
              HYPHEN{" "}
              <span className="relative inline-block">
                Bestsellers
                <svg
                  aria-hidden="true"
                  viewBox="0 0 210 18"
                  fill="none"
                  className="-bottom-2 left-0 absolute h-3.5 w-full text-[var(--color-accent-lime)]"
                >
                  <path
                    d="M3 13C56 4 148 3 207 10"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {totalPages > 1 && (
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                  aria-label="Previous bestsellers"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-white text-[#121212] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#121212] hover:text-white hover:shadow-xs active:scale-90"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[42px] text-center text-xs font-semibold tabular-nums text-[var(--color-ink-muted)]">
                  {page + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => (p + 1) % totalPages)}
                  aria-label="Next bestsellers"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-accent-lime-hover)] hover:shadow-xs active:scale-90"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <Link
              href="/collections/bestsellers"
              className="inline-flex items-center gap-2 rounded-full border border-[#121212] bg-white px-5 py-2.5 text-xs font-semibold tracking-wide text-[#121212] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#121212] hover:text-white hover:shadow-sm active:scale-95"
            >
              View All Bestsellers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Desktop (4-col) & Tablet (2-col) Grid */}
        <div
          ref={gridRef}
          className="mt-8 hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Mobile Horizontal Scroll-Snap Carousel with Next-Card Peek */}
        <div className="-mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {orderedProducts.slice(0, 8).map((product) => (
            <div key={product.id} className="w-[78%] shrink-0 snap-start">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
