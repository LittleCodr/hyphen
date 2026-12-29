import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  listActiveProducts,
  listCategories,
  listCollections,
  listConcerns,
  listIngredients,
} from "@/lib/firestore/repository";
import { ShopCatalogClient } from "@/components/collections/ShopCatalogClient";
import { buildBreadcrumbSchema, buildItemListSchema } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Shop HYPHEN Products | Skincare Range & Routines",
  description:
    "Browse verified HYPHEN skincare formulas across face serums, SPF 50+/70+ sunscreens, ceramide barrier moisturizers, cleansers, and peptide lip care.",
  canonicalPath: "/shop",
});

export default async function ShopPage() {
  const [products, categories, concerns, ingredients, collections] = await Promise.all([
    listActiveProducts(),
    listCategories(),
    listConcerns(),
    listIngredients(),
    listCollections(),
  ]);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildItemListSchema({
              name: "All HYPHEN Skincare Formulas",
              description:
                "Complete 68-product HYPHEN skincare directory across serums, sunscreens SPF 50+/70+, ceramide moisturizers, cleansers & peptide lip care.",
              path: "/shop",
              items: products.slice(0, 50).map((p) => ({
                name: p.name,
                path: `/products/${p.slug}`,
                imageUrl: p.image.url || undefined,
              })),
            }),
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop All", path: "/shop" },
            ]),
          ]),
        }}
      />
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
            <div className="mt-4 flex flex-wrap gap-2">
              {collections.map((c) => (
                <Link
                  key={c.id}
                  href={`/collections/${c.slug}`}
                  className="rounded-full border border-[var(--color-border-subtle)] bg-white px-3.5 py-1 text-xs font-semibold text-[#121212] hover:border-[#121212]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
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
