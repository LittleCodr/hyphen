"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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

export function HeroSection() {
  const [slideIdx, setSlideIdx] = useState(0);

  const scopeRef = useGsapContext(({ gsap }) => {
    gsap.from(".hero-fade", {
      opacity: 0,
      y: 12,
      duration: MOTION_TIMINGS.standard,
      ease: MOTION_EASINGS.editorialReveal,
      clearProps: "transform,opacity",
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[slideIdx]!;

  return (
    <section
      ref={scopeRef}
      className="relative overflow-hidden border-b border-[var(--color-border-subtle)] bg-[#F3F3F3]"
    >
      <Link href={current.href} className="hero-fade relative block w-full">
        {/* Desktop Hero Banner */}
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

        {/* Mobile Hero Banner */}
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

      {/* Carousel Controls & Direct Editorial Bar */}
      <div className="border-t border-[var(--color-border-subtle)] bg-white py-4">
        <div className="container-editorial flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              aria-label="Previous campaign slide"
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-strong)] hover:bg-[#121212] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next campaign slide"
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-strong)] hover:bg-[#121212] hover:text-white"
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
                  className={`h-1.5 transition-all ${
                    idx === slideIdx ? "w-6 bg-[#121212]" : "w-2 bg-black/25"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="sr-only">
              Hyphen: Clinical, Science-Backed Skincare Co-Founded by Kriti Sanon
            </h1>
            <Link
              href={current.href}
              className="inline-flex items-center gap-2 bg-[#121212] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#2a2a2a]"
            >
              {current.cta} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 border border-[#121212] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#121212] hover:bg-[#121212] hover:text-white"
            >
              Shop All 68 Formulas
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
