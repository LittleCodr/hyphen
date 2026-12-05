import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  listActiveProducts,
  listCategories,
  listConcerns,
  listIngredients,
  listPublishedArticles,
  listRoutines,
} from "@/lib/firestore/repository";
import { HeroSection } from "@/components/hero/HeroSection";
import { BestsellersShowcase } from "@/components/products/BestsellersShowcase";
import { ProductCard } from "@/components/products/ProductCard";
import { IngredientScrollStory } from "@/components/ingredients/IngredientScrollStory";
import { InnovationSpotlight3D } from "@/components/hero/InnovationSpotlight3D";
import { ScrollRevealSection } from "@/components/motion/ScrollRevealSection";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";

export const revalidate = 300;

const CATEGORY_PASTELS = [
  "bg-[#FEF9DB]",
  "bg-[#EDE9FE]",
  "bg-[#ECFCCB]",
  "bg-[#FFEDD5]",
  "bg-[#FCE7F3]",
  "bg-[#E0F2FE]",
  "bg-[#F3F4F6]",
  "bg-[#F3E8FF]",
  "bg-[#FCE7F3]",
];

const CONCERN_ACCENTS = [
  "bg-[#FEF9DB]",
  "bg-[#E0F2FE]",
  "bg-[#ECFCCB]",
  "bg-[#EDE9FE]",
  "bg-[#FCE7F3]",
];

export default async function HomePage() {
  const [products, categories, concerns, ingredients, routines, articles] =
    await Promise.all([
      listActiveProducts(),
      listCategories(),
      listConcerns(),
      listIngredients(),
      listRoutines(),
      listPublishedArticles(),
    ]);

  const bestsellers = products.filter((p) => p.isBestseller);
  const newLaunches = products.filter((p) => p.isNewLaunch).slice(0, 4);

  return (
    <>
      <HeroSection />

      {/* Organic Pastel Category Discovery Strip */}
      <ScrollRevealSection className="py-12">
        <div className="container-editorial">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {categories.map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.id}`}
                className="reveal-item group flex flex-col items-center text-center"
              >
                <div
                  className={`relative flex h-24 w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] p-2 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[var(--shadow-soft)] ${
                    CATEGORY_PASTELS[idx % CATEGORY_PASTELS.length]
                  }`}
                >
                  {cat.imageUrl && (
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-white/80">
                      <Image
                        src={assetPath(cat.imageUrl)}
                        alt={cat.name}
                        fill
                        sizes="64px"
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                  )}
                </div>
                <span className="mt-2.5 text-xs font-semibold leading-tight text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* Split Editorial Bestsellers Showcase (Matches Reference Image 1) */}
      <BestsellersShowcase products={bestsellers} />

      {/* Co-Founded by Kriti Sanon Brand Campaign Section */}
      <section className="border-y border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-14 lg:py-20">
        <div className="container-editorial">
          <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative hidden aspect-[16/7] w-full overflow-hidden rounded-2xl bg-[var(--color-bg-well)] md:block">
                <Image
                  src={assetPath(
                    "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"
                  )}
                  alt="HYPHEN — Skincare Co-Founded by Kriti Sanon"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[var(--color-bg-well)] md:hidden">
                <Image
                  src={assetPath(
                    "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-mobile.webp"
                  )}
                  alt="HYPHEN — Skincare Co-Founded by Kriti Sanon"
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <span className="inline-block rounded-full bg-[var(--color-bg-pink)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#121212]">
                Co-Founded by Kriti Sanon
              </span>
              <h2 className="mt-4 font-display text-[var(--text-h1)] font-semibold leading-tight text-[#121212]">
                Have It All.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle—hyphenating science-backed actives with clean, 100% Vegan, PETA-certified formulations and a Zero Plastic Footprint.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-cobalt)]"
                >
                  Our Story <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-semibold text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)]"
                >
                  Explore All 68 Formulas
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Skin Concern */}
      <ScrollRevealSection className="py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
                Targeted Discovery
              </p>
              <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
                Shop by Skin Concern
              </h2>
            </div>
            <Link
              href="/concerns/dark-spots-pigmentation"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212] underline hover:text-[var(--color-accent-cobalt)]"
            >
              View All Protocols <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {concerns.map((concern, idx) => (
              <Link
                key={concern.id}
                href={`/concerns/${concern.slug}`}
                className={`reveal-item group flex flex-col justify-between rounded-2xl border border-[var(--color-border-subtle)] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] ${
                  CONCERN_ACCENTS[idx % CONCERN_ACCENTS.length]
                }`}
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-[#121212]">
                    {concern.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {concern.headline}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
                  Explore Protocol <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* 3D Interactive Product Spotlight */}
      <InnovationSpotlight3D />

      {/* Interactive Ingredient Storytelling */}
      <IngredientScrollStory ingredients={ingredients} />

      {/* New Launches */}
      {newLaunches.length > 0 && (
        <ScrollRevealSection className="py-16 lg:py-22">
          <div className="container-editorial">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
                  Fresh Drops
                </p>
                <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/collections/new-launch"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-white px-5 py-2 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
              >
                Shop New Launches <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {newLaunches.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </ScrollRevealSection>
      )}

      {/* Curated Routines */}
      <ScrollRevealSection className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-lavender)]/45 py-16 lg:py-20">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
            AM / PM Protocols
          </p>
          <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            3-Step Skincare Routines
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {routines.map((rt) => (
              <div
                key={rt.id}
                className="reveal-item flex flex-col justify-between rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#121212] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8f151]">
                    {rt.timeOfDay} • {rt.skinType}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#121212]">
                    {rt.name}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                    {rt.description}
                  </p>
                  <ol className="mt-6 space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
                    {rt.steps.map((st) => (
                      <li key={st.stepNumber} className="flex items-start gap-3 text-sm">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-xs font-bold text-[#121212]">
                          {st.stepNumber}
                        </span>
                        <div>
                          <span className="font-semibold text-[#121212]">
                            {st.label}:{" "}
                          </span>
                          <span className="text-[var(--color-ink-secondary)]">
                            {st.note}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[var(--color-border-subtle)] pt-5">
                  <div>
                    {rt.bundlePricePaise && (
                      <span className="text-base font-semibold tabular-nums">
                        {formatINR(rt.bundlePricePaise)}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/routines/${rt.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-cobalt)]"
                  >
                    View Routine <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* Skin School Editorial */}
      <ScrollRevealSection className="border-t border-[var(--color-border-subtle)] bg-[#FFFDF8] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
                Skin School
              </p>
              <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
                Formulation Notes &amp; Guides
              </h2>
            </div>
            <Link
              href="/editorial"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-white px-5 py-2 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
            >
              Read All Articles <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {articles.map((art) => (
              <Link
                key={art.id}
                href={`/editorial/${art.slug}`}
                className="reveal-item group grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 sm:grid-cols-12"
              >
                {art.imageUrl && (
                  <div className="relative aspect-[4/3] bg-[var(--color-bg-well)] sm:col-span-5 sm:aspect-auto">
                    <Image
                      src={assetPath(art.imageUrl)}
                      alt={art.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-col justify-between p-6 sm:col-span-7">
                  <div>
                    <span className="inline-block rounded-full bg-[var(--color-bg-warm)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#121212]">
                      {art.category} • {art.readTimeMinutes} min read
                    </span>
                    <h3 className="mt-3 font-display text-lg font-semibold text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--color-ink-secondary)]">
                      {art.excerpt}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212]">
                    Read Guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </ScrollRevealSection>
    </>
  );
}
