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
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildFaqSchema,
} from "@/lib/seo/jsonld";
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
  const count = allProducts.filter(
    (p) =>
      p.collectionIds.includes(col.id) ||
      Boolean(col.categoryIds?.some((cid) => p.categoryIds.includes(cid))) ||
      Boolean(col.productSlugs?.includes(p.slug))
  ).length;
  return buildCollectionMetadata(col, count);
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [collection, allCollections, allProducts, ingredients, concerns, routines] =
    await Promise.all([
      getCollectionBySlug(slug),
      listCollections(),
      listActiveProducts(),
      listIngredients(),
      listConcerns(),
      listRoutines(),
    ]);

  if (!collection) notFound();

  const products = allProducts.filter(
    (p) =>
      p.collectionIds.includes(collection.id) ||
      Boolean(collection.categoryIds?.some((cid) => p.categoryIds.includes(cid))) ||
      Boolean(collection.productSlugs?.includes(p.slug))
  );

  const faqSchema = collection.faqs ? buildFaqSchema(collection.faqs) : null;

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildCollectionSchema(collection, products),
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop", path: "/shop" },
              { name: collection.name, path: `/collections/${collection.slug}` },
            ]),
            ...(faqSchema ? [faqSchema] : []),
          ]),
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
        <div className="mb-8 flex flex-wrap gap-2">
          {allCollections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                c.id === collection.id
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {collection.directAnswer && (
          <div className="mb-8 rounded-3xl border border-[#121212]/15 bg-[var(--color-bg-clinical)] p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
              Quick Summary
            </p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#121212]">
              {collection.directAnswer}
            </p>
          </div>
        )}

        {collection.comparisonRows && collection.comparisonRows.length > 0 && (
          <div className="mb-10 overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#121212]">
                Compare {collection.name} Formulas Side-by-Side
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-border-subtle)] text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    <th className="px-6 py-3 font-semibold">Formula</th>
                    <th className="px-4 py-3 font-semibold">Key Actives</th>
                    <th className="px-4 py-3 font-semibold">Best For</th>
                    <th className="px-4 py-3 font-semibold">Size &amp; Price</th>
                    <th className="px-6 py-3 font-semibold">Verified Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-subtle)]">
                  {collection.comparisonRows.map((row) => (
                    <tr key={row.productSlug} className="hover:bg-[var(--color-bg-secondary)]/60">
                      <td className="px-6 py-3.5 font-semibold text-[#121212]">
                        <Link
                          href={`/products/${row.productSlug}`}
                          className="underline decoration-[#121212]/30 underline-offset-4 hover:text-[var(--color-accent-cobalt)]"
                        >
                          {row.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--color-ink-secondary)]">
                        {row.keyActives}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--color-ink-secondary)]">
                        {row.bestFor}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#121212]">
                        {row.sizeAndPrice}
                      </td>
                      <td className="px-6 py-3.5 text-[#121212]">{row.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {collection.faqs && collection.faqs.length > 0 && (
          <div className="mt-12 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#121212]">
              {collection.name} — Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {collection.faqs.map((faq, idx) => (
                <div key={idx}>
                  <h3 className="text-sm font-semibold text-[#121212]">
                    {faq.question}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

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
