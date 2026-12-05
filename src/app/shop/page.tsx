import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  listActiveProducts,
  listCategories,
  listConcerns,
  listIngredients,
} from "@/lib/firestore/repository";
import { ShopCatalogClient } from "@/components/collections/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop All Clinical Skincare",
  description:
    "Browse all 68 verified HYPHEN formulas: serums, broad-spectrum sunscreens, ceramide moisturizers, cleansers, and peptide lip care.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, categories, concerns, ingredients] = await Promise.all([
    listActiveProducts(),
    listCategories(),
    listConcerns(),
    listIngredients(),
  ]);

  return (
    <div>
      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#FEF9DB]/70 via-[#FFFDF8] to-[#EDE9FE]/60 py-12">
        <div className="container-editorial flex flex-wrap items-end justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <Link href="/" className="hover:underline">Home</Link> /{" "}
              <span className="font-medium text-[#121212]">Shop All</span>
            </nav>
            <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
              All HYPHEN Formulas
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
              Filter by category, active ingredient, or skin concern to build a barrier-safe daily routine.
            </p>
          </div>
          <span className="rounded-full bg-[var(--color-accent-lime)] px-4 py-1.5 text-xs font-semibold text-[#121212]">
            {products.length} Verified Products
          </span>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="container-editorial py-12 text-sm">Loading catalogue...</div>
        }
      >
        <ShopCatalogClient
          initialProducts={products}
          categories={categories}
          concerns={concerns}
          ingredients={ingredients}
        />
      </Suspense>
    </div>
  );
}
