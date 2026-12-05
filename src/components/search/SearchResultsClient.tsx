"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/types/commerce";

export function SearchResultsClient({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const query = q.trim().toLowerCase();

  const matches = query
    ? products.filter((p) => {
        const haystack = [
          p.name,
          p.subtitle,
          p.productType,
          p.shortDescription,
          p.fullIngredients,
          ...p.keyActives.map((a) => a.name),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
    : products;

  return (
    <div className="container-editorial py-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
        Catalogue Search
      </p>
      <h1 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
        {query ? `Results for “${q}”` : "Search All Formulas"}
      </h1>
      <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
        {matches.length} {matches.length === 1 ? "formula" : "formulas"} found
      </p>

      {matches.length === 0 ? (
        <div className="mt-8 border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-10 text-center">
          <p className="font-display text-lg font-medium">No matching products found</p>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Try searching for Vitamin C, Ceramides, Sunscreen, Retinal, or Rice Water.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white"
          >
            Explore All Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {matches.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
