"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/types/commerce";

export function BestsellersShowcase({ products }: { products: Product[] }) {
  const [page, setPage] = useState(0);
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const visible = products.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <section className="py-14 lg:py-20">
      <div className="container-editorial grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Editorial Column (Matches Reference Image 1) */}
        <div className="flex flex-col justify-between lg:col-span-3 lg:pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-cobalt)]">
              Most Loved
            </p>
            <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold leading-[1.1] text-[#121212]">
              HYPHEN Bestsellers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              Everyday clinical essentials tested for Indian weather and barrier resilience.
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
              aria-label="Previous bestsellers"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-white text-[#121212] transition-colors hover:bg-[#121212] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => (p + 1) % totalPages)}
              aria-label="Next bestsellers"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="ml-1 text-xs font-medium tabular-nums text-[var(--color-ink-muted)]">
              {page + 1} / {totalPages}
            </span>
          </div>

          <div className="mt-6">
            <Link
              href="/collections/bestsellers"
              className="inline-flex items-center gap-2 rounded-full border border-[#121212] bg-white px-5 py-2.5 text-xs font-semibold tracking-wide text-[#121212] transition-colors hover:bg-[#121212] hover:text-white"
            >
              View All {products.length} Bestsellers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right 4-Card Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-9 xl:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
