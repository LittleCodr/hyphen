import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  listActiveProducts,
  listApprovedReviewsForProduct,
  listConcerns,
  listIngredients,
  listRoutines,
} from "@/lib/firestore/repository";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildProductGroupSchema,
  buildProductSchema,
} from "@/lib/seo/jsonld";
import { buildProductMetadata } from "@/lib/seo/metadata";
import { resolveProductFaqs } from "@/lib/seo/product-aeo";

export async function generateStaticParams() {
  const products = await listActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return buildProductMetadata(product);
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, allProducts, ingredients, concerns, routines] =
    await Promise.all([
      listApprovedReviewsForProduct(product.id),
      listActiveProducts(),
      listIngredients(),
      listConcerns(),
      listRoutines(),
    ]);

  const related = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categoryIds.some((c) => product.categoryIds.includes(c)) ||
          p.concernIds.some((c) => product.concernIds.includes(c)))
    )
    .slice(0, 4);

  const fallbackRelated =
    related.length >= 4
      ? related
      : [
          ...related,
          ...allProducts.filter(
            (p) => p.id !== product.id && !related.some((r) => r.id === p.id)
          ),
        ].slice(0, 4);

  const matchingIngredients = ingredients.filter((i) =>
    product.ingredientIds.includes(i.id)
  );
  const matchingConcerns = concerns.filter((c) =>
    product.concernIds.includes(c.id)
  );
  const matchingRoutines = routines.filter((r) =>
    r.steps.some((s) => s.productSlug === product.slug)
  );

  const primaryProductSchema =
    product.variants.length > 1
      ? buildProductGroupSchema(product, reviews)
      : buildProductSchema(product, reviews);
  const resolvedFaqs = resolveProductFaqs(product);
  const faqSchema = resolvedFaqs.length > 0 ? buildFaqSchema(resolvedFaqs) : null;
  const howToSchema =
    product.usageInstructions.length >= 2
      ? buildHowToSchema({
          name: `How to Use ${product.name}`,
          description:
            product.shortDescription ||
            `Step-by-step application guide for ${product.name}.`,
          path: `/products/${product.slug}`,
          imageUrl: product.image.url || undefined,
          steps: product.usageInstructions.map((text, idx) => ({
            name: `Step ${idx + 1}`,
            text,
          })),
        })
      : null;

  const jsonLdNodes = [
    primaryProductSchema,
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/shop" },
      { name: product.name, path: `/products/${product.slug}` },
    ]),
    ...(faqSchema ? [faqSchema] : []),
    ...(howToSchema ? [howToSchema] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLdNodes),
        }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        relatedProducts={fallbackRelated}
        resolvedFaqs={resolvedFaqs}
      />

      {/* Server-rendered Contextual Internal Links: Ingredient, Concern & Routine Hubs */}
      {(matchingIngredients.length > 0 ||
        matchingConcerns.length > 0 ||
        matchingRoutines.length > 0) && (
        <section className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-10">
          <div className="container-editorial flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
              Explore Related Guides:
            </span>
            {matchingIngredients.map((ing) => (
              <Link
                key={ing.id}
                href={`/ingredients/${ing.slug}`}
                className="rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-1.5 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
              >
                {ing.name.split(" (")[0]} Guide
              </Link>
            ))}
            {matchingConcerns.map((con) => (
              <Link
                key={con.id}
                href={`/concerns/${con.slug}`}
                className="rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-1.5 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
              >
                {con.name} Routine
              </Link>
            ))}
            {matchingRoutines.map((rt) => (
              <Link
                key={rt.id}
                href={`/routines/${rt.slug}`}
                className="rounded-full bg-[var(--color-accent-lime)] px-4 py-1.5 text-xs font-semibold text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
              >
                {rt.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
