import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCollectionBySlug,
  listActiveProducts,
  listCollections,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";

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
  const col = await getCollectionBySlug(slug);
  if (!col) return { title: "Collection Not Found" };
  return {
    title: col.name,
    description: col.description,
    alternates: { canonical: `/collections/${col.slug}` },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [collection, allProducts] = await Promise.all([
    getCollectionBySlug(slug),
    listActiveProducts(),
  ]);

  if (!collection) notFound();

  const products = allProducts.filter((p) => p.collectionIds.includes(collection.id));

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbJsonLd([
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
      </section>
    </div>
  );
}
