import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Play, Sparkles } from "lucide-react";
import { ScrollRevealSection } from "@/components/motion/ScrollRevealSection";
import { VideoTestimonialsCarousel } from "@/components/testimonials/VideoTestimonialsCarousel";
import { VIDEO_TESTIMONIALS } from "@/data/testimonials";
import { listActiveProducts } from "@/lib/firestore/repository";
import {
  buildAboutPageSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { assetPath } from "@/lib/utils/paths";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "About HYPHEN Skincare | Operated by Srijan Rai | shophyphen.in",
  description:
    "Learn about HYPHEN Skincare (shophyphen.in), operated by Srijan Rai at A-431, Durga Gali, Mandawali, Delhi - 110092. Explore all 68 100% vegan, PETA-certified formulas co-founded by Kriti Sanon.",
  canonicalPath: "/about",
  imageUrl: "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp",
});

const ABOUT_FAQS = [
  {
    question: "Who operates shophyphen.in and what is the registered business address?",
    answer:
      "shophyphen.in is operated by Srijan Rai, with our registered business and customer care address at A-431, Durga Gali, Mandawali, Delhi - 110092, India. For order support or inquiries, contact care@shophyphen.in or +91 9004082257.",
  },
  {
    question: "Who founded HYPHEN skincare and when did it launch?",
    answer:
      "HYPHEN is an Indian D2C skincare brand launched in July 2023 and co-founded by actress Kriti Sanon under Kreative Beauty Private Limited to pair clinical actives with everyday botanicals.",
  },
  {
    question: "What are the bestselling Kriti Sanon HYPHEN skincare products and prices?",
    answer:
      "Top customer-rated products include All I Need Sunscreen SPF 50 PA++++ (₹310, 1,390 reviews), Golden Hour Glow Serum (₹450, 1,265 reviews), Ceramides Milky Toner Essence (₹349, 457 reviews), 2% Ceramide-Peptide Barrier Repair Moisturizer (₹310–₹400), and Vitamin-Infused Peptide Lip Balms (₹240–₹279).",
  },
  {
    question: "Are HYPHEN skincare products 100% vegan and cruelty-free?",
    answer:
      "Yes. HYPHEN formulations are 100% vegan, PETA-certified cruelty-free, dermatologically tested, and crafted for humid and tropical Indian skin climates.",
  },
  {
    question: "Where can I buy genuine HYPHEN skincare products online in India with offers?",
    answer:
      "Shop all 68 verified HYPHEN formulas directly on shophyphen.in with 100% prepaid online payments (PayU UPI, Cards & NetBanking), coupon codes (WELCOME, GLOW10, HYPHEN100, HYPHEN15), and FREE pan-India shipping on ALL orders with no minimum cart value.",
  },
];

const CATEGORY_TILES = [
  {
    title: "New Launches",
    image: "/assets/about/05-cat-triple-pore-mask.webp",
    href: "/collections/new-launch",
    accent: "bg-[#ECFCCB]",
  },
  {
    title: "Face Serum",
    image: "/assets/about/06-cat-double-shot.webp",
    href: "/shop?category=cat-serums",
    accent: "bg-[#FEF9DB]",
  },
  {
    title: "Moisturizer",
    image: "/assets/about/07-cat-melanoclear.webp",
    href: "/shop?category=cat-moisturizers",
    accent: "bg-[#E0F2FE]",
  },
  {
    title: "Lip Care",
    image: "/assets/about/08-cat-jelly-lip-balm.webp",
    href: "/shop?category=cat-lip-balms",
    accent: "bg-[#FCE7F3]",
  },
];

const ROUTINE_STEPS = [
  {
    step: "Step 1",
    title: "Cleanse",
    image: "/assets/about/12-step-cleanse-rice.webp",
    href: "/shop?category=cat-cleansers",
    tone: "bg-[#FEF9DB]",
  },
  {
    step: "Step 2",
    title: "Tone",
    image: "/assets/about/13-step-tone-ceramide.webp",
    href: "/shop?category=cat-masks-toners",
    tone: "bg-[#FCE7F3]",
  },
  {
    step: "Step 3",
    title: "Treat",
    image: "/assets/about/14-step-treat-adp.webp",
    href: "/shop?category=cat-serums",
    tone: "bg-[#EDE9FE]",
  },
  {
    step: "Step 4",
    title: "Moisturize",
    image: "/assets/about/07-cat-melanoclear.webp",
    href: "/shop?category=cat-moisturizers",
    tone: "bg-[#E0F2FE]",
  },
  {
    step: "Step 5",
    title: "Protect",
    image: "/assets/about/15-step-protect-sunscreen.webp",
    href: "/shop?category=cat-sunscreens",
    tone: "bg-[#ECFCCB]",
  },
];

const SKIN_CONCERNS = [
  {
    title: "Dark spots, pigmentation",
    image: "/assets/about/19-concern-dark-spots.jpg",
    href: "/concerns/dark-spots-pigmentation",
  },
  {
    title: "Oily, acne skin",
    image: "/assets/about/20-concern-oily-acne.webp",
    href: "/concerns/oily-acne-prone-skin",
  },
  {
    title: "Dry skin",
    image: "/assets/about/21-concern-dry-skin.webp",
    href: "/concerns/dry-to-very-dry-skin",
  },
  {
    title: "Fine lines, sagging, wrinkles",
    image: "/assets/about/22-concern-ageing.webp",
    href: "/concerns/aging-skin-support",
  },
];

export default async function AboutPage() {
  const products = await listActiveProducts();
  const aboutFaqSchema = buildFaqSchema(ABOUT_FAQS);
  return (
    <div className="bg-[var(--color-bg-primary)] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildAboutPageSchema(),
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "About HYPHEN", path: "/about" },
            ]),
            ...(aboutFaqSchema ? [aboutFaqSchema] : []),
          ]),
        }}
      />
      {/* 1. Editorial Intro & Top Bestseller Focus Poster */}
      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EAF2FB] via-[#F7FAFF] to-[#FFFDF8] py-12 lg:py-16">
        <div className="container-editorial">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#121212]">
                <Sparkles className="h-3.5 w-3.5" /> Hyphen to Have It All
              </span>
              <h1 className="mt-4 font-display text-[var(--text-hero)] font-semibold leading-[1.06] text-[#121212]">
                Science-Backed Actives. Clean, 100% Vegan,{" "}
                <span className="relative inline-block">
                  Have It All.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 210 16"
                    fill="none"
                    className="-bottom-1.5 left-0 absolute h-3 w-full text-[var(--color-accent-lime)]"
                  >
                    <path
                      d="M3 12C62 4 148 3 207 10"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                We combine multiple ingredients in one product to offer result-driven solutions to give you MORE &amp; MORE, because YOU DESERVE TO HAVE IT ALL! Co-founded by Kriti Sanon, HYPHEN blends proven clinical actives with clean, everyday skincare crafted for Indian weather.
              </p>
              <p className="mt-3 text-sm font-medium text-[#121212]">
                Storefront operated by <strong>Srijan Rai</strong> •{" "}
                <span className="text-[var(--color-ink-secondary)]">
                  A-431, Durga Gali, Mandawali, Delhi - 110092 • care@shophyphen.in
                </span>
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-semibold text-[#121212]">
                {[
                  "100% Vegan",
                  "PETA Certified",
                  "Zero Plastic Footprint",
                  "Dermatologically Tested",
                ].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-subtle)] bg-white px-3.5 py-1.5 shadow-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-accent-cobalt)]" />
                    {badge}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-accent-cobalt)]"
                >
                  Explore All 68 Formulas <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/collections/bestsellers"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-lime)] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)]"
                >
                  Shop Bestsellers
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
                <Image
                  src={assetPath(
                    "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"
                  )}
                  alt="HYPHEN — Co-Founded by Kriti Sanon"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Top Bestseller In-Focus Banner + Official Brand Film */}
      <ScrollRevealSection className="py-12 lg:py-16">
        <div className="container-editorial space-y-8">
          <Link
            href="/collections/bestsellers"
            className="reveal-item block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]"
          >
            <Image
              src={assetPath("/assets/about/01-bestseller-top-banner.jpg")}
              alt="Our iconic Bi-Phasic serums & Bestsellers in Focus"
              width={2000}
              height={900}
              className="h-auto w-full object-cover"
            />
          </Link>

          <div className="reveal-item grid grid-cols-1 items-center gap-8 rounded-3xl border border-[var(--color-border-subtle)] bg-[#121212] p-5 text-white shadow-[var(--shadow-soft)] sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black">
                <video
                  src={assetPath("/assets/about/02-hero-video.mp4")}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="aspect-video w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#121212]">
                <Play className="h-3 w-3 fill-current" /> Official Brand Film
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
                Clean Clinical Skincare Built for Real Routines
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Every HYPHEN bottle pairs high-efficacy actives—like 10% Vitamin C, 4% Tranexamic Acid, encapsulated Retinal, and Ceramide-Peptide complexes—with soothing botanicals so one formula replaces multiple cluttered steps.
              </p>
              <Link
                href="/collections/glow-range"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#121212] transition-colors hover:bg-[var(--color-accent-lime)]"
              >
                Explore Glow &amp; Pigmentation <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </ScrollRevealSection>

      {/* 3. Shop By Category Official Header & Green DNA Showcase */}
      <ScrollRevealSection className="py-10 lg:py-14">
        <div className="container-editorial">
          <div className="reveal-item overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <Image
              src={assetPath("/assets/about/03-shop-by-category-header.jpg")}
              alt="Shop by Category — HYPHEN"
              width={2000}
              height={400}
              className="h-auto w-full object-cover"
            />
          </div>

          <div
            className="reveal-item relative mt-6 overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] p-6 shadow-[var(--shadow-soft)] sm:p-8"
            style={{
              backgroundImage: `url(${assetPath("/assets/about/04-dna-green-bg.jpg")})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {CATEGORY_TILES.map((tile) => (
                <Link
                  key={tile.title}
                  href={tile.href}
                  className="group flex flex-col items-center rounded-2xl border border-white/70 bg-white/95 p-4 text-center shadow-xs backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]"
                >
                  <div
                    className={`relative aspect-square w-full overflow-hidden rounded-xl ${tile.accent}`}
                  >
                    <Image
                      src={assetPath(tile.image)}
                      alt={tile.title}
                      fill
                      sizes="(max-width: 768px) 45vw, 22vw"
                      className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-3 font-display text-sm font-semibold text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
                    {tile.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </ScrollRevealSection>

      {/* 4. Featured Campaign Launch Banners */}
      <ScrollRevealSection className="py-8 lg:py-12">
        <div className="container-editorial grid grid-cols-1 gap-6">
          <Link
            href="/products/melanoclear-brightening-moisturizer-50-gm"
            className="reveal-item block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <Image
              src={assetPath("/assets/about/09-melanoclear-banner.jpg")}
              alt="Melanoclear Brightening Moisturizer New Launch Banner"
              width={2000}
              height={900}
              className="h-auto w-full object-cover"
            />
          </Link>

          <Link
            href="/products/dual-phasic-advance-de-pigmentation-serum-30ml"
            className="reveal-item block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <Image
              src={assetPath("/assets/about/10-duo-serum-banner.jpg")}
              alt="Iconic Bi-Phasic Duo Serum Banner"
              width={2000}
              height={900}
              className="h-auto w-full object-cover"
            />
          </Link>
        </div>
      </ScrollRevealSection>

      {/* 5. Build Your 5-Step Routine */}
      <ScrollRevealSection className="border-y border-[var(--color-border-subtle)] bg-white py-12 lg:py-16">
        <div className="container-editorial">
          <div className="reveal-item overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] shadow-xs">
            <Image
              src={assetPath("/assets/about/11-routine-header.jpg")}
              alt="Build Your Routine Header"
              width={2000}
              height={400}
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-cobalt)]">
                Daily Regimen Architecture
              </p>
              <h2 className="mt-1 font-display text-[var(--text-h2)] font-semibold text-[#121212]">
                Build your routine
              </h2>
            </div>
            <Link
              href="/routines/am-glow-essentials"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212] underline hover:text-[var(--color-accent-cobalt)]"
            >
              Shop AM &amp; PM Routines <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {ROUTINE_STEPS.map((st) => (
              <Link
                key={st.step}
                href={st.href}
                className={`reveal-item group flex flex-col justify-between rounded-2xl border border-[var(--color-border-subtle)] p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] ${st.tone}`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#121212]">
                    {st.step}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#121212]/60 transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="relative my-3 aspect-square w-full overflow-hidden rounded-xl bg-white/80">
                  <Image
                    src={assetPath(st.image)}
                    alt={`${st.step} - ${st.title}`}
                    fill
                    sizes="(max-width: 768px) 45vw, 18vw"
                    className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="text-center font-display text-sm font-semibold text-[#121212]">
                  {st.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* 6. Shop By Formulas + Before & After Skin Concerns */}
      <ScrollRevealSection className="py-12 lg:py-16">
        <div className="container-editorial space-y-8">
          <div className="reveal-item grid grid-cols-1 gap-6">
            <Link
              href="/shop"
              className="block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]"
            >
              <Image
                src={assetPath("/assets/about/16-shop-by-formulas-header.jpg")}
                alt="Shop by Formulas Header"
                width={2000}
                height={400}
                className="h-auto w-full object-cover"
              />
            </Link>
            <Link
              href="/shop"
              className="block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]"
            >
              <Image
                src={assetPath("/assets/about/17-formula-banner.jpg")}
                alt="Clinical Formulas Banner"
                width={2000}
                height={900}
                className="h-auto w-full object-cover"
              />
            </Link>
          </div>

          <div className="reveal-item overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <Image
              src={assetPath("/assets/about/18-before-after-header.jpg")}
              alt="Shop by Skin Concern — Before & After"
              width={2000}
              height={400}
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKIN_CONCERNS.map((concern) => (
              <Link
                key={concern.title}
                href={concern.href}
                className="reveal-item group overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-bg-well)]">
                  <Image
                    src={assetPath(concern.image)}
                    alt={concern.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <h3 className="font-display text-sm font-semibold text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
                    {concern.title}
                  </h3>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#121212]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* 7. Award-Winning Crowd Favorites & About the Brand Poster */}
      <ScrollRevealSection className="pt-4">
        <div className="container-editorial space-y-6">
          <div className="reveal-item overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <Image
              src={assetPath("/assets/about/23-award-winning-header.jpg")}
              alt="Shop Award-Winning Essentials Header"
              width={2000}
              height={400}
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="reveal-item grid grid-cols-1 gap-6 md:grid-cols-2">
            <Link
              href="/products/hydrating-ceramide-toner-essence"
              className="block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-0.5"
            >
              <Image
                src={assetPath("/assets/about/24-crowd-fav-1.jpg")}
                alt="Crowd Favorite Hydrating Ceramide Toner Essence Banner 1"
                width={1500}
                height={1000}
                className="h-auto w-full object-cover"
              />
            </Link>
            <Link
              href="/products/hydrating-ceramide-toner-essence"
              className="block overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-0.5"
            >
              <Image
                src={assetPath("/assets/about/25-crowd-fav-2.jpg")}
                alt="Crowd Favorite Hydrating Ceramide Toner Essence Banner 2"
                width={1500}
                height={1000}
                className="h-auto w-full object-cover"
              />
            </Link>
          </div>

          <div className="reveal-item overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <Image
              src={assetPath("/assets/about/26-ugc-video-title.jpg")}
              alt="Real Results from the HYPHEN Community"
              width={2000}
              height={400}
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="-mx-4 sm:-mx-6 lg:-mx-8">
            <VideoTestimonialsCarousel videos={VIDEO_TESTIMONIALS} products={products} />
          </div>

          <div className="reveal-item overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <Image
              src={assetPath("/assets/about/27-about-the-brand.jpg")}
              alt="About the HYPHEN Brand — Clean, Clinical, Vegan"
              width={2000}
              height={900}
              className="h-auto w-full object-cover"
            />
          </div>

          {/* Factual Entity Profile & Kriti Sanon Brand Answers (AEO/GEO) */}
          <div className="reveal-item grid grid-cols-1 gap-6 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-12 md:p-8">
            <div className="md:col-span-5">
              <span className="inline-block rounded-full bg-[var(--color-bg-clinical)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
                HYPHEN Brand Profile
              </span>
              <h2 className="mt-3 font-display text-2xl font-semibold text-[#121212]">
                HYPHEN Skincare &amp; Storefront Details
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                Operated by <strong className="text-[#121212]">Srijan Rai</strong> from{" "}
                <strong className="text-[#121212]">A-431, Durga Gali, Mandawali, Delhi - 110092</strong>, delivering 100% vegan, PETA-certified clinical skincare formulations co-founded by Kriti Sanon across India.
              </p>
              <dl className="mt-4 divide-y divide-[var(--color-border-subtle)] text-xs">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Store Operator / Proprietor</dt>
                  <dd className="text-right font-semibold text-[#121212]">Srijan Rai</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Registered Address</dt>
                  <dd className="text-right font-medium text-[#121212]">
                    A-431, Durga Gali, Mandawali, Delhi - 110092
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Brand Co-Founder</dt>
                  <dd className="text-right font-medium text-[#121212]">Kriti Sanon (Launched July 2023)</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Customer Care</dt>
                  <dd className="text-right font-medium text-[#121212]">
                    care@shophyphen.in • +91 9004082257
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Formulations</dt>
                  <dd className="text-right font-medium text-[#121212]">100% Vegan • PETA Certified</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Catalogue &amp; Price Range</dt>
                  <dd className="text-right font-medium text-[#121212]">68 SKUs • ₹209 – ₹1,029</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">Checkout &amp; Shipping</dt>
                  <dd className="text-right font-medium text-[#121212]">
                    100% Prepaid (UPI, Cards &amp; NetBanking) • Free Shipping Always
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                <Link
                  href="/collections/sunscreens"
                  className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Sunscreens
                </Link>
                <Link
                  href="/collections/lip-balms"
                  className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Peptide Lip Balms
                </Link>
                <Link
                  href="/collections/ceramide-barrier-care"
                  className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Ceramide Barrier Creams
                </Link>
                <Link
                  href="/editorial/kriti-sanon-hyphen-skincare-guide-products-prices"
                  className="rounded-full bg-[var(--color-bg-secondary)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Complete Brand Guide →
                </Link>
              </div>
            </div>

            <div className="space-y-4 md:col-span-7">
              <h3 className="font-display text-lg font-semibold text-[#121212]">
                Frequently Asked Questions
              </h3>
              {ABOUT_FAQS.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]/55 p-4"
                >
                  <h4 className="text-sm font-semibold text-[#121212]">{faq.question}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollRevealSection>
    </div>
  );
}
