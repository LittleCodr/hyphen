import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, FlaskConical, Droplets } from "lucide-react";
import {
  listActiveProducts,
  listCategories,
  listConcerns,
  listIngredients,
  listPublishedArticles,
  listRoutines,
} from "@/lib/firestore/repository";
import { HeroSection } from "@/components/hero/HeroSection";
import { ProductCard } from "@/components/products/ProductCard";
import { IngredientScrollStory } from "@/components/ingredients/IngredientScrollStory";
import { InnovationSpotlight3D } from "@/components/hero/InnovationSpotlight3D";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";

export const revalidate = 300;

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

  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 4);
  const newLaunches = products.filter((p) => p.isNewLaunch).slice(0, 4);

  return (
    <>
      <HeroSection />

      {/* Category Quick-Nav Strip */}
      <section className="border-b border-[var(--color-border-subtle)] bg-white py-10">
        <div className="container-editorial">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.id}`}
                className="group flex flex-col items-center border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-3 text-center transition-colors hover:border-[#121212]"
              >
                <div className="relative h-16 w-16 overflow-hidden rounded-full bg-white">
                  {cat.imageUrl && (
                    <Image
                      src={assetPath(cat.imageUrl)}
                      alt={cat.name}
                      fill
                      sizes="64px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <span className="mt-2.5 font-display text-[11px] font-medium uppercase tracking-wider text-[#121212]">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="py-16 lg:py-24">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
                Most Repurchased
              </p>
              <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
                HYPHEN Bestsellers
              </h2>
            </div>
            <Link
              href="/collections/bestsellers"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
            >
              View All Bestsellers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Co-Founded by Kriti Sanon Brand Campaign Section */}
      <section className="border-y border-[var(--color-border-subtle)] bg-[#F3F3F3]">
        <div className="container-editorial py-12 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative hidden aspect-[16/7] w-full overflow-hidden border border-[var(--color-border-subtle)] bg-white md:block">
                <Image
                  src={assetPath("/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp")}
                  alt="HYPHEN — Skincare Co-Founded by Kriti Sanon"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--color-border-subtle)] bg-white md:hidden">
                <Image
                  src={assetPath("/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-mobile.webp")}
                  alt="HYPHEN — Skincare Co-Founded by Kriti Sanon"
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
                Co-Founded by Kriti Sanon
              </p>
              <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium leading-tight text-[#121212]">
                Have It All.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle—hyphenating science-backed actives with clean, 100% Vegan, PETA-certified formulations and a Zero Plastic Footprint.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#2a2a2a]"
                >
                  Our Story <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 border border-[#121212] bg-white px-6 py-3 text-xs font-medium uppercase tracking-wider text-[#121212] hover:bg-[#121212] hover:text-white"
                >
                  Explore Catalogue
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Skin Concern */}
      <section className="bg-white py-16 lg:py-20">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            Targeted Discovery
          </p>
          <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
            Shop by Skin Concern
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {concerns.map((concern) => (
              <Link
                key={concern.id}
                href={`/concerns/${concern.slug}`}
                className="group flex flex-col justify-between border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-6 transition-colors hover:border-[#121212] hover:bg-white"
              >
                <div>
                  <h3 className="font-display text-base font-medium text-[#121212]">
                    {concern.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {concern.headline}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212] group-hover:underline">
                  Explore Protocol <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3D Interactive Product Spotlight */}
      <InnovationSpotlight3D />

      {/* Interactive Ingredient Storytelling */}
      <IngredientScrollStory ingredients={ingredients} />

      {/* New Launches */}
      {newLaunches.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="container-editorial">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
                  Latest Releases
                </p>
                <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/collections/new-launch"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
              >
                Shop New Launches <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newLaunches.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Curated Routines */}
      <section className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-clinical)] py-16 lg:py-20">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            AM / PM Protocols
          </p>
          <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
            3-Step Skincare Routines
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {routines.map((rt) => (
              <div
                key={rt.id}
                className="flex flex-col justify-between border border-[var(--color-border-subtle)] bg-white p-8"
              >
                <div>
                  <span className="inline-block bg-[#121212] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                    {rt.timeOfDay} • {rt.skinType}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-medium text-[#121212]">
                    {rt.name}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                    {rt.description}
                  </p>
                  <ol className="mt-6 space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
                    {rt.steps.map((st) => (
                      <li key={st.stepNumber} className="flex items-start gap-3 text-sm">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--color-bg-secondary)] text-xs font-semibold">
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
                    className="inline-flex items-center gap-2 bg-[#121212] px-5 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#2a2a2a]"
                  >
                    View Routine <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Pillars */}
      <section className="border-t border-[var(--color-border-subtle)] bg-white py-14">
        <div className="container-editorial grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="flex items-start gap-4">
            <FlaskConical className="h-6 w-6 shrink-0 text-[#121212]" />
            <div>
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider">
                Science-Backed Actives
              </h3>
              <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                Clean, 100% Vegan, PETA-certified skincare combining potent actives with natural essentials.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Droplets className="h-6 w-6 shrink-0 text-[#121212]" />
            <div>
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider">
                Zero Plastic Footprint
              </h3>
              <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                Result-driven skincare designed for Indian weather and responsible packaging impact.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[#121212]" />
            <div>
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider">
                Complete 68-SKU Catalogue
              </h3>
              <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                Every formula, variant, price, and active percentage verified from source records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Skin School Editorial */}
      <section className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
                Skin School
              </p>
              <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
                Formulation Notes &amp; Guides
              </h2>
            </div>
            <Link
              href="/editorial"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
            >
              Read All Articles <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {articles.map((art) => (
              <Link
                key={art.id}
                href={`/editorial/${art.slug}`}
                className="group grid grid-cols-1 border border-[var(--color-border-subtle)] bg-white sm:grid-cols-12"
              >
                {art.imageUrl && (
                  <div className="relative aspect-[4/3] bg-[var(--color-bg-clinical)] sm:col-span-5 sm:aspect-auto">
                    <Image
                      src={assetPath(art.imageUrl)}
                      alt={art.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-col justify-between p-6 sm:col-span-7">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-accent-slate-dark)]">
                      {art.category} • {art.readTimeMinutes} min read
                    </span>
                    <h3 className="mt-2 font-display text-lg font-medium text-[#121212] group-hover:underline">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--color-ink-secondary)]">
                      {art.excerpt}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212]">
                    Read Guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
