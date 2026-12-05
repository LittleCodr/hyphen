import { Suspense } from "react";
import type { Metadata } from "next";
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
    "Browse serums, broad-spectrum sunscreens, ceramide moisturizers, fermented rice water cleansers, and peptide lip care.",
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
      <section className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-12">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            Complete Catalogue
          </p>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
            All Clinical Formulas
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
            Filter by category, active ingredient, or skin concern to build a barrier-safe daily routine.
          </p>
        </div>
      </section>

      <Suspense fallback={<div className="container-editorial py-12 text-sm">Loading catalogue...</div>}>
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
