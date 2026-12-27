"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HeartHandshake,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useGsapContext } from "@/hooks/useGsapContext";
import { MOTION_EASINGS, MOTION_TIMINGS } from "@/lib/motion/timings";
import { assetPath } from "@/lib/utils/paths";

const HERO_SLIDES = [
  {
    id: "new-launch",
    desktopSrc: "/assets/campaigns/hero/desktop.jpg",
    mobileSrc: "/assets/campaigns/hero/mobile.jpg",
    alt: "HYPHEN New Launches — Hydra Biome Mist, SOS Recovery Cream & Filter Shield SPF 50",
    href: "/collections/new-launch",
    cta: "Shop New Launches",
  },
  {
    id: "happier-skin",
    desktopSrc: "/assets/campaigns/hero/happier-skin-desktop.webp",
    mobileSrc: "/assets/campaigns/hero/happier-skin-mobile.webp",
    alt: "HYPHEN Happier Skin Campaign — Daily Science-Backed Essentials",
    href: "/collections/bestsellers",
    cta: "Shop Bestsellers",
  },
  {
    id: "quenching-care",
    desktopSrc: "/assets/campaigns/hero/skin-quenching-desktop.webp",
    mobileSrc: "/assets/campaigns/hero/skin-quenching-desktop.webp",
    alt: "HYPHEN Skin Quenching Care — Ceramide Milky Toner & Barrier Moisturizers",
    href: "/collections/hydrating-range",
    cta: "Shop Hydration Range",
  },
];

const TRUST_PILLARS = [
  { icon: Truck, label: "Free Delivery • No Min. Order" },
  { icon: FlaskConical, label: "Dermatologically Tested" },
  { icon: ShieldCheck, label: "Clean & 100% Vegan" },
  { icon: HeartHandshake, label: "Made For Indian Skin" },
];

export function HeroSection() {
  const [slideIdx, setSlideIdx] = useState(0);

  const scopeRef = useGsapContext(({ gsap }) => {
    gsap.from(".hero-controls-stagger", {
      y: 16,
      opacity: 0,
      duration: MOTION_TIMINGS.standard,
      stagger: 0.07,
      ease: MOTION_EASINGS.editorialReveal,
      clearProps: "transform,opacity",
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[slideIdx]!;

  return (
    <section ref={scopeRef} className="relative bg-[#FFFDF8] pb-4">
      {/* Preserved Original Hero Image Asset — Uncropped & Untouched */}
      <div className="relative w-full overflow-hidden bg-[#F6F3EC]">
        <Link href={current.href} className="relative block w-full">
          <div className="relative hidden aspect-[16/5] w-full md:block">
            <Image
              src={assetPath(current.desktopSrc)}
              alt={current.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>

          <div className="relative aspect-[4/5] w-full md:hidden">
            <Image
              src={assetPath(current.mobileSrc)}
              alt={current.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </Link>

        {/* Subtle Hero Controls Bar Overlay on Desktop / Clean Strip on Mobile */}
        <div className="border-t border-[var(--color-border-subtle)] bg-white/95 py-3.5 backdrop-blur-sm">
          <div className="container-editorial flex flex-wrap items-center justify-between gap-4 pb-4 md:pb-6">
            <div className="hero-controls-stagger flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous campaign slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-white text-[#121212] transition-colors hover:bg-[#121212] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next campaign slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="ml-2 flex items-center gap-1.5">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIdx ? "w-7 bg-[#121212]" : "w-2 bg-black/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="hero-controls-stagger flex flex-wrap items-center gap-3">
              <h1 className="sr-only">
                Hyphen: Clinical, Science-Backed Skincare Co-Founded by Kriti Sanon
              </h1>
              <Link
                href={current.href}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-lime)] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#121212] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[var(--color-accent-lime-hover)]"
              >
                {current.cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-[#121212] bg-white px-6 py-2.5 text-xs font-semibold tracking-wide text-[#121212] transition-colors hover:bg-[#121212] hover:text-white"
              >
                Shop All 68 Formulas
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Benefits Strip (Inspired by Reference Image 1) */}
      <div className="container-editorial relative z-20 -mt-5">
        <div className="hero-controls-stagger grid grid-cols-2 gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white px-5 py-4 shadow-[var(--shadow-float)] md:grid-cols-4 md:px-8">
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-3 md:justify-start"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-secondary)] text-[#121212]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium text-[#121212] sm:text-sm">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
