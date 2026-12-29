import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getConcernBySlug,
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

export async function generateStaticParams() {
  const list = await listConcerns();
  return list.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const concern = await getConcernBySlug(slug);
  if (!concern) return { title: "Concern Not Found" };
  return buildPageMetadata({
    title: `Skincare for ${concern.name} | HYPHEN Products & Routine Guide`,
    description: `${concern.headline} ${concern.description}`,
    canonicalPath: `/concerns/${concern.slug}`,
  });
}

const CONCERN_SUPPLEMENTAL_SLUGS: Record<string, string[]> = {
  "con-oily-acne": [
    "matte-max-velvet-touch-sunscreen-spf-70-pa",
    "cooling-sunscreen",
    "2-cica-exosomes-oil-free-moisturizer-100ml",
    "oil-free-moisturizer",
    "barrier-care-cream-oily-skin",
    "acne-defence-daily-serum",
    "hyphen-clarifying-acne-cleanser",
  ],
  "con-dry-skin": [
    "barrier-care-face-cream-dry-skin",
    "ceramide-rich-pillow-cream",
    "hydrating-ceramide-toner-essence",
    "sos-recovery-cream-3-panthenol-medecassoside-for-repair-30g",
    "vitamin-infused-peptide-lip-balm-vanilla-10g",
    "hyphen-vitamin-infused-peptide-lip-balm-hazel-peachy-nude",
  ],
  "con-sensitive": [
    "sos-recovery-cream-3-panthenol-medecassoside-for-repair-30g",
    "sun-milk-100-mineral-sunscreen-spf-50-pa",
    "hydrating-microbiome-ampoule-face-mist-fermented-rice-extract-60ml",
    "hydrating-ceramide-toner-essence",
  ],
};

export default async function ConcernPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [concern, products, allConcerns, ingredients, routines] =
    await Promise.all([
      getConcernBySlug(slug),
      listActiveProducts(),
      listConcerns(),
      listIngredients(),
      listRoutines(),
    ]);
  if (!concern) notFound();

  const extraSlugs = new Set(CONCERN_SUPPLEMENTAL_SLUGS[concern.id] || []);
  const matching = products.filter(
    (p) => p.concernIds.includes(concern.id) || extraSlugs.has(p.slug)
  );
  const faqSchema = concern.faqs ? buildFaqSchema(concern.faqs) : null;
  const listSchema = buildItemListSchema({
    name: `HYPHEN Skincare for ${concern.name}`,
    description: concern.description,
    path: `/concerns/${concern.slug}`,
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
              { name: concern.name, path: `/concerns/${concern.slug}` },
            ]),
            ...(faqSchema ? [faqSchema] : []),
          ]),
        }}
      />

      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EEF4FF] via-[#FFFDF8] to-[#FCE7F3]/50 py-12 lg:py-16">
        <div className="container-editorial">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
            <Link href="/" className="hover:underline">Home</Link> /{" "}
            <Link href="/shop" className="hover:underline">Shop</Link> /{" "}
            <span className="font-medium text-[#121212]">{concern.name}</span>
          </nav>

          <span className="mt-4 inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)] shadow-xs">
            Skin Concern Protocol
          </span>
          <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            {concern.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base font-medium text-[#121212]">
            {concern.headline}
          </p>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
            {concern.description}
          </p>
          {concern.lastReviewedAt && (
            <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
              Cosmetic skincare guidance • Last reviewed{" "}
              {new Date(concern.lastReviewedAt).toLocaleDateString("en-IN")}
            </p>
          )}
        </div>
      </section>

      <section className="container-editorial py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {allConcerns.map((c) => (
            <Link
              key={c.id}
              href={`/concerns/${c.slug}`}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                c.id === concern.id
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {(concern.audience || concern.cautions) && (
          <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {concern.audience && (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                <h2 className="font-display text-sm font-semibold text-[#121212]">
                  Who This Is For
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                  {concern.audience}
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
              <h2 className="font-display text-sm font-semibold text-[#121212]">
                Suggested Routine Steps
              </h2>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-[var(--color-ink-secondary)]">
                {concern.recommendedSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            {concern.cautions && (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-warm)]/60 p-5">
                <h2 className="font-display text-sm font-semibold text-[#121212]">
                  Dermatologist &amp; Patch-Test Advice
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                  {concern.cautions}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {matching.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {concern.faqs && concern.faqs.length > 0 && (
          <div className="mt-12 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#121212]">
              {concern.name} — Quick Answers
            </h2>
            <div className="mt-4 space-y-4">
              {concern.faqs.map((faq, idx) => (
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
            {ingredients.map((i) => (
              <Link
                key={i.id}
                href={`/ingredients/${i.slug}`}
                className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
              >
                {i.name.split(" (")[0]} →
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
              href="/editorial/best-lightweight-sunscreen-for-oily-skin-india"
              className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              Oily Skin SPF Guide →
            </Link>
            <Link
              href="/editorial/best-ceramide-barrier-repair-moisturizers-india"
              className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              Ceramide Moisturizers Guide →
            </Link>
          </div>
          {concern.sources && concern.sources.length > 0 && (
            <div className="text-[var(--color-ink-muted)]">
              Reference:{" "}
              {concern.sources.map((s) => (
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
