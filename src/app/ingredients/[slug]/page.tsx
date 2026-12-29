import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getIngredientBySlug,
  listActiveProducts,
  listConcerns,
  listIngredients,
  listRoutines,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildItemListSchema,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const INGREDIENT_KEYWORD_MATCH: Record<string, string[]> = {
  "ing-vitc": ["vitamin c", "ascorbic", "kakadu", "ferulic"],
  "ing-ceramides": ["ceramide"],
  "ing-tranexamic": ["tranexamic", "kojic"],
  "ing-retinal": ["retinal"],
  "ing-rice": ["rice water", "rice extract", "fermented rice"],
  "ing-niacinamide": ["niacinamide", "arbutin"],
  "ing-peptides": ["peptide", "squalane"],
  "ing-cica": ["cica", "panthenol", "madecassoside", "centella", "heartleaf"],
  "ing-salicylic": ["salicylic", "azelaic", "aha", "bha", "glycolic"],
};

export async function generateStaticParams() {
  const list = await listIngredients();
  return list.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ing = await getIngredientBySlug(slug);
  if (!ing) return { title: "Ingredient Not Found" };
  const cleanLabel = ing.name.split(" (")[0] || ing.name;
  return buildPageMetadata({
    title: `${cleanLabel} in Skincare | Benefits, Use & HYPHEN Products`,
    description: `${ing.summary} Learn concentration range (${ing.concentrationRange}), layering compatibility, cautions, and explore matching HYPHEN formulas.`,
    canonicalPath: `/ingredients/${ing.slug}`,
  });
}

export default async function IngredientPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [ingredient, products, allIngredients, concerns, routines] =
    await Promise.all([
      getIngredientBySlug(slug),
      listActiveProducts(),
      listIngredients(),
      listConcerns(),
      listRoutines(),
    ]);
  if (!ingredient) notFound();

  const keywords = INGREDIENT_KEYWORD_MATCH[ingredient.id] || [];
  const matching = products.filter((p) => {
    if (p.ingredientIds.includes(ingredient.id)) return true;
    if (keywords.length === 0) return false;
    const blob = `${p.name} ${p.subtitle} ${p.shortDescription} ${p.keyActives
      .map((a) => `${a.name} ${a.percentage || ""}`)
      .join(" ")}`.toLowerCase();
    return keywords.some((kw) => blob.includes(kw));
  });
  const faqSchema = ingredient.faqs ? buildFaqSchema(ingredient.faqs) : null;
  const listSchema = buildItemListSchema({
    name: `${ingredient.name} — HYPHEN Formulas`,
    description: ingredient.summary,
    path: `/ingredients/${ingredient.slug}`,
    items: matching.map((p) => ({
      name: p.name,
      path: `/products/${p.slug}`,
      imageUrl: p.image.url || undefined,
    })),
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            listSchema,
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop", path: "/shop" },
              { name: ingredient.name, path: `/ingredients/${ingredient.slug}` },
            ]),
            ...(faqSchema ? [faqSchema] : []),
          ]),
        }}
      />

      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#FEF9DB]/75 via-[#FFFDF8] to-[#ECFCCB]/60 py-12 lg:py-16">
        <div className="container-editorial">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
            <Link href="/" className="hover:underline">Home</Link> /{" "}
            <Link href="/shop" className="hover:underline">Shop</Link> /{" "}
            <span className="font-medium text-[#121212]">{ingredient.name}</span>
          </nav>

          <span className="mt-4 inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)] shadow-xs">
            Ingredient Guide • {ingredient.concentrationRange}
          </span>
          <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            {ingredient.name}
          </h1>
          <p className="mt-1 text-xs font-mono text-[var(--color-ink-muted)]">
            INCI / Compound: {ingredient.scientificName}
            {ingredient.lastReviewedAt
              ? ` • Reviewed ${new Date(ingredient.lastReviewedAt).toLocaleDateString("en-IN")}`
              : ""}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {ingredient.howItWorks}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {ingredient.idealFor.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--color-bg-pink)] px-3.5 py-1 text-xs font-semibold text-[#121212]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {allIngredients.map((i) => (
            <Link
              key={i.id}
              href={`/ingredients/${i.slug}`}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                i.id === ingredient.id
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]"
              }`}
            >
              {i.name}
            </Link>
          ))}
        </div>

        {(ingredient.layeringGuidance || ingredient.cautions) && (
          <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {ingredient.layeringGuidance && (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                <h2 className="font-display text-sm font-semibold text-[#121212]">
                  How to Layer &amp; Use
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                  {ingredient.layeringGuidance}
                </p>
              </div>
            )}
            {ingredient.cautions && (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-warm)]/60 p-5">
                <h2 className="font-display text-sm font-semibold text-[#121212]">
                  Cautions &amp; Cosmetic Notes
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                  {ingredient.cautions}
                </p>
              </div>
            )}
          </div>
        )}

        <h2 className="font-display text-xl font-semibold">
          Formulas Featuring {ingredient.name} ({matching.length})
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {matching.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {ingredient.faqs && ingredient.faqs.length > 0 && (
          <div className="mt-12 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#121212]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {ingredient.faqs.map((faq, idx) => (
                <div key={idx}>
                  <h3 className="text-sm font-semibold text-[#121212]">{faq.question}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border-subtle)] pt-6 text-xs">
          <div className="flex flex-wrap gap-2">
            {concerns.slice(0, 3).map((c) => (
              <Link
                key={c.id}
                href={`/concerns/${c.slug}`}
                className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
              >
                {c.name} →
              </Link>
            ))}
            {routines.map((r) => (
              <Link
                key={r.id}
                href={`/routines/${r.slug}`}
                className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
              >
                {r.name} →
              </Link>
            ))}
            <Link
              href="/collections/ceramide-barrier-care"
              className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              Ceramide Collection →
            </Link>
            <Link
              href="/editorial/best-ceramide-barrier-repair-moisturizers-india"
              className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              Ceramide Moisturizers Guide →
            </Link>
            <Link
              href="/editorial/best-lightweight-sunscreen-for-oily-skin-india"
              className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              Sunscreen Oily Skin Guide →
            </Link>
          </div>
          {ingredient.sources && ingredient.sources.length > 0 && (
            <div className="text-[var(--color-ink-muted)]">
              Reference:{" "}
              {ingredient.sources.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#121212]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
