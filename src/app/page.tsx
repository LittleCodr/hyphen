import type { Metadata } from "next";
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
import { RealProductSpotlight } from "@/components/products/RealProductSpotlight";
import { ScrollRevealSection } from "@/components/motion/ScrollRevealSection";
import { ParallaxLayers } from "@/components/interactions/ParallaxLayers";
import { ScrollVideo } from "@/components/interactions/ScrollVideo";
import { LinkPreview } from "@/components/interactions/LinkPreview";
import { LogoMenu } from "@/components/interactions/LogoMenu";
import { StickyTitles } from "@/components/interactions/StickyTitles";
import {
  RisingLines,
  FilmGrain,
} from "@/components/interactions/ScrollPrimitives";
import { VideoTestimonialsCarousel } from "@/components/testimonials/VideoTestimonialsCarousel";
import { VIDEO_TESTIMONIALS } from "@/data/testimonials";
import { formatINR } from "@/lib/pricing/calculator";
import { buildFaqSchema, buildItemListSchema } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { assetPath } from "@/lib/utils/paths";

const HOME_FAQS = [
  {
    question: "Who founded HYPHEN skincare?",
    answer:
      "HYPHEN (Kreative Beauty Private Limited) was launched in July 2023 and co-founded by Kriti Sanon to bring multi-active, 100% vegan, PETA-certified everyday formulations crafted for Indian skin.",
  },
  {
    question: "Which HYPHEN bestsellers are most popular?",
    answer:
      "Customer favorites include All I Need Sunscreen SPF 50 PA++++, Matte Max SPF 70+, Golden Hour Glow Serum, Ceramides Milky Toner Essence, Ceramide Barrier Repair Creams, Peptide Lip Balms (₹240+), and 4% Tranexamic Acid Serum.",
  },
  {
    question: "How do pan-India shipping and prepaid orders work on shophyphen.in?",
    answer:
      "All orders on shophyphen.in are 100% prepaid online via PayU (UPI, Cards & NetBanking). Shipping is completely FREE on all orders across India with no minimum cart value required and 5–7 working day delivery.",
  },
];

export const metadata: Metadata = buildPageMetadata({
  title: "HYPHEN Skincare & Products | Official Brand Store (Co-Founded by Kriti Sanon)",
  description:
    "Shop authentic HYPHEN skincare co-founded by Kriti Sanon under Kreative Beauty Pvt. Ltd. Explore Vitamin C serums, Ceramide barrier creams, Peptide lip balms, SPF 70+ sunscreens, and Skin School guides.",
  canonicalPath: "/",
  imageUrl: "/assets/brand/identity/og-image.jpg",
});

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

const CATEGORY_ROUTE_MAP: Record<string, string> = {
  "cat-serums": "/collections/face-serums",
  "cat-sunscreens": "/collections/sunscreens",
  "cat-moisturizers": "/collections/moisturizers",
  "cat-cleansers": "/collections/cleansers",
  "cat-lip-balms": "/collections/lip-balms",
};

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
  const spotlightSlugs = [
    "10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested",
    "hydrating-microbiome-ampoule-face-mist-fermented-rice-extract-60ml",
    "sos-recovery-cream-3-panthenol-medecassoside-for-repair-30g",
  ];
  const spotlightProducts = spotlightSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const homeFaqSchema = buildFaqSchema(HOME_FAQS);
  const homeListSchema = buildItemListSchema({
    name: "HYPHEN Bestselling Skincare Formulas",
    description:
      "Top customer-rated HYPHEN serums, sunscreens SPF 50+/70+, ceramide moisturizers, and peptide lip balms.",
    path: "/",
    items: (bestsellers.length > 0 ? bestsellers : products)
      .slice(0, 12)
      .map((p) => ({
        name: p.name,
        path: `/products/${p.slug}`,
        imageUrl: p.image.url || undefined,
      })),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            homeListSchema,
            ...(homeFaqSchema ? [homeFaqSchema] : []),
          ]),
        }}
      />
      <HeroSection />

      {/* Organic Pastel Category Discovery Strip */}
      <ScrollRevealSection className="py-12">
        <div className="container-editorial">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {categories.map((cat, idx) => (
              <Link
                key={cat.id}
                href={CATEGORY_ROUTE_MAP[cat.id] || `/shop?category=${cat.id}`}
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

      {/* Featured collection rail — marks expand to reveal their label */}
      <ScrollRevealSection className="pb-4">
        <div className="container-editorial">
          <LogoMenu
            items={concerns.slice(0, 5).map((c) => ({
              label: c.name,
              href: `/concerns/${c.slug}`,
            }))}
          />
        </div>
      </ScrollRevealSection>

      {/* Full-Width Bestsellers Carousel Grid */}
      <BestsellersShowcase products={bestsellers} />

      {/* Co-Founded by Kriti Sanon Editorial Brand Story */}
      <ScrollRevealSection className="border-y border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EAF2FB] via-[#F5F9FF] to-[#FFFDF8] py-14 lg:py-20">
        <div className="container-editorial">
          <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-[#DCE8F6] bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xs sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="reveal-item order-2 lg:order-1 lg:col-span-5">
              <span className="inline-block rounded-full bg-[var(--color-accent-lime)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#121212]">
                Co-Founded by Kriti Sanon
              </span>
              <h2 className="mt-4 font-display text-[var(--text-h1)] font-semibold leading-[1.12] text-[#121212]">
                Skincare That Fits Your{" "}
                <span className="relative inline-block">
                  Everyday.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 14"
                    fill="none"
                    className="-bottom-1.5 left-0 absolute h-2.5 w-full text-[var(--color-accent-lime)]"
                  >
                    <path
                      d="M2 10C48 3 128 3 178 9"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle—hyphenating science-backed actives with clean, 100% Vegan, PETA-certified formulations and a Zero Plastic Footprint.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full border border-[var(--color-border-subtle)] bg-[#FFFDF8] px-3.5 py-1.5 text-[11px] font-semibold text-[#121212]">
                  100% Vegan
                </span>
                <span className="rounded-full border border-[var(--color-border-subtle)] bg-[#FFFDF8] px-3.5 py-1.5 text-[11px] font-semibold text-[#121212]">
                  PETA Certified
                </span>
                <span className="rounded-full border border-[var(--color-border-subtle)] bg-[#FFFDF8] px-3.5 py-1.5 text-[11px] font-semibold text-[#121212]">
                  Zero Plastic Footprint
                </span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-accent-cobalt)]"
                >
                  Explore Our Story <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full border border-[#121212] bg-white px-6 py-3.5 text-xs font-semibold tracking-wide text-[#121212] transition-colors hover:bg-[var(--color-accent-lime)]"
                >
                  Shop All {products.length} Formulas
                </Link>
              </div>
            </div>

            <div className="reveal-item order-1 lg:order-2 lg:col-span-7">
              <div className="relative hidden aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#DCE8F6] bg-[#EAF2FB] md:block">
                <Image
                  src={assetPath(
                    "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"
                  )}
                  alt="HYPHEN — Skincare Co-Founded by Kriti Sanon"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#DCE8F6] bg-[#EAF2FB] md:hidden">
                <Image
                  src={assetPath(
                    "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-mobile.webp"
                  )}
                  alt="HYPHEN — Skincare Co-Founded by Kriti Sanon"
                  fill
                  sizes="100vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollRevealSection>

      {/* Parallax editorial band — layers travel at different depths */}
      <section className="relative overflow-hidden" aria-label="Clinically tested skincare">
        <ParallaxLayers
          height="min(72dvh, 620px)"
          className="bg-[var(--color-bg-dark)]"
          layers={[
            {
              depth: 2.4,
              content: (
                <Image
                  src={assetPath("/assets/about/04-dna-green-bg.jpg")}
                  alt=""
                  fill
                  sizes="100vw"
                  className="scale-110 object-cover opacity-70"
                />
              ),
            },
            {
              depth: 1.1,
              content: (
                <div className="absolute inset-0 bg-[oklch(17.8%_0_0_/_0.58)]" />
              ),
            },
            {
              depth: -0.5,
              content: (
                <div className="container-editorial flex h-full flex-col items-center justify-center text-center text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-main)]">
                    In-Vivo Tested
                  </p>
                  <h2 className="mt-3 max-w-2xl font-display text-[var(--text-hero)] font-semibold leading-tight">
                    Formulas proven on Indian skin
                  </h2>
                  <RisingLines count={3} className="mt-7 w-40" />
                </div>
              ),
            },
          ]}
        />
        <FilmGrain opacity={0.13} />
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

      {/* Real Verified Hero Formula Spotlight */}
      <RealProductSpotlight
        products={spotlightProducts.length > 0 ? spotlightProducts : products.slice(0, 3)}
      />

      {/* Shoppable Video Testimonials & Real Routines Carousel */}
      <VideoTestimonialsCarousel videos={VIDEO_TESTIMONIALS} products={products} />

      {/* Interactive Ingredient Storytelling */}
      <IngredientScrollStory ingredients={ingredients} />

      {/* Scroll-scrubbed film — the visitor drags the clip's timeline */}
      <ScrollVideo
        src={assetPath("/assets/about/02-hero-video.mp4")}
        height="240dvh"
        className="border-y border-[var(--color-border-subtle)]"
      >
        <div className="container-editorial text-center text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-main)]">
            Scroll to play
          </p>
          <h2 className="mt-3 font-display text-[var(--text-hero)] font-semibold leading-tight drop-shadow-lg">
            Science you can watch work
          </h2>
        </div>
      </ScrollVideo>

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

          {/* Sticky titles — each routine heading pins, the next pushes it away */}
          <StickyTitles
            className="mt-8"
            sections={routines.map((rt) => ({
              id: `routine-${rt.slug}`,
              title: rt.name,
              body: (
                <div className="card-outer flex flex-col justify-between p-8 shadow-[var(--shadow-soft)]">
                  <div>
                    <span className="inline-block rounded-full bg-[var(--color-ink-primary)] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-main)]">
                      {rt.timeOfDay} • {rt.skinType}
                    </span>
                    <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
                      {rt.description}
                    </p>
                    <ol className="mt-6 space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
                      {rt.steps.map((st) => (
                        <li key={st.stepNumber} className="flex items-start gap-3 text-sm">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-main)] text-xs font-bold text-[var(--color-ink-primary)]">
                            {st.stepNumber}
                          </span>
                          <div>
                            <span className="font-semibold text-[var(--color-ink-primary)]">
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
                    {rt.bundlePricePaise ? (
                      <span className="text-base font-semibold tabular-nums">
                        {formatINR(rt.bundlePricePaise)}
                      </span>
                    ) : (
                      <span />
                    )}
                    <Link
                      href={`/routines/${rt.slug}`}
                      className="pressable inline-flex items-center gap-2 rounded-full bg-[var(--color-ink-primary)] px-6 py-3 text-xs font-semibold text-[var(--color-ink-inverse)] transition-colors hover:bg-[var(--color-accent-cobalt)]"
                    >
                      View Routine <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ),
            }))}
          />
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

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...articles].reverse().slice(0, 6).map((art) => (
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

      {/* Brand Entity Clarity & Quick Answers (AEO) */}
      <section className="border-t border-[var(--color-border-subtle)] bg-white py-14">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
                HYPHEN Brand &amp; Store Guide
              </p>
              <h2 className="mt-2 font-display text-[var(--text-h2)] font-semibold text-[#121212]">
                Quick Answers on HYPHEN Skincare
              </h2>
            </div>
            {/* Link previews — each link raises a thumbnail that follows the
                cursor, so the destination is visible before the click. */}
            <div className="flex flex-wrap gap-5 text-xs font-semibold">
              <LinkPreview
                href="/about"
                image={assetPath("/assets/about/04-dna-green-bg.jpg")}
                label="Our story, actives and testing standards"
              >
                About &amp; Brand Story
              </LinkPreview>
              <LinkPreview
                href="/policies/shipping-policy"
                image={assetPath("/assets/about/03-shop-by-category-header.jpg")}
                label="Free pan-India delivery, 2-day returns"
              >
                Shipping &amp; Returns
              </LinkPreview>
              <LinkPreview
                href="/contact"
                image={assetPath("/assets/about/01-bestseller-top-banner.jpg")}
                label="Talk to our skin advisors"
              >
                Customer Care
              </LinkPreview>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-5">
              <h3 className="font-display text-sm font-semibold text-[#121212]">
                Who founded HYPHEN skincare?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                HYPHEN (Kreative Beauty Private Limited) was launched in July 2023 and co-founded by Kriti Sanon to bring multi-active, 100% vegan, PETA-certified everyday formulations crafted for Indian skin.{" "}
                <Link href="/editorial/kriti-sanon-hyphen-skincare-guide-products-prices" className="underline">
                  Read full brand &amp; price guide
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-5">
              <h3 className="font-display text-sm font-semibold text-[#121212]">
                Which HYPHEN bestsellers are most popular?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                Customer favorites include{" "}
                <Link href="/collections/sunscreens" className="underline">
                  SPF 50+ &amp; 70+ Sunscreens
                </Link>
                ,{" "}
                <Link href="/collections/ceramide-barrier-care" className="underline">
                  Ceramide Barrier Repair Creams
                </Link>
                ,{" "}
                <Link href="/collections/lip-balms" className="underline">
                  Peptide Lip Balms (₹240+)
                </Link>
                , and{" "}
                <Link href="/products/dual-phasic-advance-de-pigmentation-serum-30ml" className="underline">
                  4% Tranexamic Acid Serum
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-5">
              <h3 className="font-display text-sm font-semibold text-[#121212]">
                How do pan-India shipping &amp; prepaid orders work?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                All orders on shophyphen.in are 100% prepaid online via PayU (UPI, Cards &amp; NetBanking). Shipping is completely FREE on ALL orders across India with no minimum cart value required and 5–7 working day delivery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
