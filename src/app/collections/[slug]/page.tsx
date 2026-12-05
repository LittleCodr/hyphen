import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCollectionBySlug,
  listActiveProducts,
  listCollections,
  listConcerns,
  listIngredients,
  listRoutines,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonld";
import { buildCollectionMetadata } from "@/lib/seo/metadata";

export async function generateStaticParams() {
  const cols = await listCollections();
  return cols.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [col, allProducts] = await Promise.all([
    getCollectionBySlug(slug),
    listActiveProducts(),
  ]);
  if (!col) return { title: "Collection Not Found" };
  const count = allProducts.filter((p) => p.collectionIds.includes(col.id)).length;
  return buildCollectionMetadata(col, count);
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [collection, allProducts, ingredients, concerns, routines] =
    await Promise.all([
      getCollectionBySlug(slug),
      listActiveProducts(),
      listIngredients(),
      listConcerns(),
      listRoutines(),
    ]);

  if (!collection) notFound();

  const products = allProducts.filter((p) => p.collectionIds.includes(collection.id));

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop", path: "/shop" },
              { name: collection.name, path: `/collections/${collection.slug}` },
            ])
          ),
        }}
      />

      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EEF4FF] via-[#FFFDF8] to-[#FCE7F3]/50 py-12 lg:py-16">
        <div className="container-editorial flex flex-wrap items-end justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <Link href="/" className="hover:underline">Home</Link> /{" "}
              <Link href="/shop" className="hover:underline">Shop</Link> /{" "}
              <span className="font-medium text-[#121212]">{collection.name}</span>
            </nav>
            <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
              {collection.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
              {collection.description}
              {collection.slug === "bestsellers"
                ? " Curated from verified catalogue bestseller flags reflecting highest customer repurchase demand across Barrier Care, Peptide Lip Balms, Serums, and SPF."
                : ""}
            </p>
          </div>
          <span className="rounded-full bg-[var(--color-accent-lime)] px-4 py-1.5 text-xs font-semibold text-[#121212]">
            {products.length} {products.length === 1 ? "Formula" : "Formulas"}
          </span>
        </div>
      </section>

      <section className="container-editorial py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Contextual Internal Links for Collection Authority */}
        <div className="mt-14 grid grid-cols-1 gap-6 rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-6 md:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
              Explore By Ingredient
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ingredients.map((i) => (
                <Link
                  key={i.id}
                  href={`/ingredients/${i.slug}`}
                  className="rounded-full border border-[var(--color-border-subtle)] bg-white px-3 py-1.5 text-xs font-medium text-[#121212] hover:border-[#121212]"
                >
                  {i.name.split(" (")[0]}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
              Shop By Concern
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {concerns.map((c) => (
                <Link
                  key={c.id}
                  href={`/concerns/${c.slug}`}
                  className="rounded-full border border-[var(--color-border-subtle)] bg-white px-3 py-1.5 text-xs font-medium text-[#121212] hover:border-[#121212]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
              Daily Routines
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {routines.map((r) => (
                <Link
                  key={r.id}
                  href={`/routines/${r.slug}`}
                  className="rounded-full border border-[var(--color-border-subtle)] bg-white px-3 py-1.5 text-xs font-medium text-[#121212] hover:border-[#121212]"
                >
                  {r.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
