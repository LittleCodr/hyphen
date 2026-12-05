"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/ToastProvider";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";
import type { Product } from "@/types/commerce";
import type { VideoTestimonial } from "@/data/testimonials";

function ReelCard({
  reel,
  linkedProducts,
  onOpenModal,
}: {
  reel: VideoTestimonial;
  linkedProducts: Product[];
  onOpenModal: () => void;
}) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const [added, setAdded] = useState(false);

  const primary = linkedProducts[0];
  if (!primary || !primary.variants[0]) return null;

  const displayTitle = reel.comboDisplayTitle || primary.name;
  const pricePaise =
    reel.comboPricePaise ??
    linkedProducts.reduce(
      (sum, item) => sum + (item.variants[0]?.pricePaise ?? 0),
      0
    );

  const inStock = linkedProducts.every((p) => {
    const v = p.variants[0];
    return v && v.isAvailable && v.stockOnHand - v.stockReserved > 0;
  });

  const handleAddFeatured = () => {
    if (!inStock) return;
    for (const item of linkedProducts) {
      const variant = item.variants[0];
      if (variant) {
        addItem(item, variant, 1);
      }
    }
    setAdded(true);
    toast(
      linkedProducts.length > 1
        ? `Added ${displayTitle} (${linkedProducts.length} items) to bag`
        : `Added ${primary.name} to bag`
    );
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group flex w-[215px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)] sm:w-[228px]">
      {/* 9:16 Vertical Reel Preview Frame */}
      <button
        type="button"
        onClick={onOpenModal}
        aria-label={`Play reel for ${displayTitle}`}
        className="relative aspect-[9/14] w-full overflow-hidden bg-[#121212] text-left focus:outline-none"
      >
        <video
          src={assetPath(reel.localVideoUrl)}
          poster={assetPath(reel.thumbUrl)}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {/* Subtle bottom gradient for overlaid mini product thumbnails */}
        <div
          aria-hidden="true"
          className="pointer-events-none inset-x-0 bottom-0 absolute h-24 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
        />

        {/* Play indicator pill top-right */}
        <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-transform group-hover:scale-110">
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        </span>

        {/* Overlaid Mini Product Card Thumbnails bottom-left */}
        <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5">
          {linkedProducts.slice(0, 2).map((prod) => (
            <div
              key={prod.id}
              className="relative h-12 w-12 overflow-hidden rounded-lg border border-white/85 bg-white shadow-md"
            >
              <Image
                src={assetPath(prod.image.url)}
                alt={prod.name}
                fill
                sizes="48px"
                className="object-contain p-0.5"
              />
            </div>
          ))}
        </div>
      </button>

      {/* Product Info + Full-Width Add CTA matching official screenshot */}
      <div className="flex flex-1 flex-col justify-between p-2.5">
        <div className="px-0.5">
          <Link
            href={`/products/${primary.slug}`}
            className="line-clamp-1 font-display text-[13px] font-semibold text-[#121212] hover:text-[var(--color-accent-cobalt)]"
            title={displayTitle}
          >
            {displayTitle}
          </Link>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#121212]">
            {formatINR(pricePaise)}
          </p>
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddFeatured}
          className={`mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:bg-black/15 disabled:text-black/40 ${
            added
              ? "bg-[var(--color-accent-lime)] text-[#121212]"
              : "bg-[#121212] text-white hover:bg-[var(--color-accent-cobalt)]"
          }`}
        >
          {!inStock ? (
            "SOLD OUT"
          ) : added ? (
            <>
              <Check className="h-3.5 w-3.5" /> ADDED
            </>
          ) : (
            "ADD TO CART"
          )}
        </button>
      </div>
    </article>
  );
}

export function VideoTestimonialsCarousel({
  videos,
  products,
}: {
  videos: VideoTestimonial[];
  products: Product[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const { addItem } = useCart();
  const { toast } = useToast();

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.slug, p])),
    [products]
  );

  const resolvedReels = useMemo(
    () =>
      videos
        .map((reel) => ({
          reel,
          linkedProducts: reel.productSlugs
            .map((slug) => productMap.get(slug))
            .filter((p): p is Product => Boolean(p)),
        }))
        .filter((entry) => entry.linkedProducts.length > 0),
    [videos, productMap]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % resolvedReels.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + resolvedReels.length) % resolvedReels.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, resolvedReels.length]);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  if (resolvedReels.length === 0) return null;

  const activeEntry =
    activeIndex !== null ? resolvedReels[activeIndex] ?? null : null;

  return (
    <section className="py-14 lg:py-20">
      <div className="container-editorial">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-cobalt)]">
              Watch It In Action
            </p>
            <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold leading-tight text-[#121212]">
              Real Routines &amp;{" "}
              <span className="relative inline-block">
                Testimonials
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
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Previous video testimonials"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-white text-[#121212] transition-colors hover:bg-[#121212] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Next video testimonials"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Shoppable Reels Carousel Strip */}
        <div className="relative mt-7">
          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {resolvedReels.map(({ reel, linkedProducts }, idx) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                linkedProducts={linkedProducts}
                onOpenModal={() => setActiveIndex(idx)}
              />
            ))}
          </div>

          {/* Floating Right Arrow on Desktop matching screenshot */}
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll reels right"
            className="right-2 top-[40%] hidden -translate-y-1/2 absolute z-20 h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-white/95 text-[#121212] shadow-lg backdrop-blur-xs transition-transform hover:scale-105 lg:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Interactive HD Video Lightbox Modal */}
      {activeEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="HYPHEN Shoppable Video Reel"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl bg-[#121212] text-white shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close video player"
              className="right-4 top-4 absolute z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white hover:text-[#121212]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left: Vertical Reel Player */}
            <div className="relative flex aspect-[9/14] max-h-[78vh] w-full items-center justify-center bg-black md:col-span-6">
              <video
                key={activeEntry.reel.id}
                controls
                autoPlay
                loop
                playsInline
                muted={muted}
                poster={assetPath(activeEntry.reel.thumbUrl)}
                className="h-full w-full object-contain"
              >
                <source src={activeEntry.reel.hdVideoUrl} type="video/mp4" />
                <source
                  src={assetPath(activeEntry.reel.localVideoUrl)}
                  type="video/mp4"
                />
              </video>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute video" : "Mute video"}
                className="left-4 top-4 absolute flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs hover:bg-white hover:text-[#121212]"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null
                      ? 0
                      : (prev - 1 + resolvedReels.length) % resolvedReels.length
                  )
                }
                aria-label="Previous reel"
                className="left-3 top-1/2 absolute flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-white hover:text-[#121212]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null ? 0 : (prev + 1) % resolvedReels.length
                  )
                }
                aria-label="Next reel"
                className="right-3 top-1/2 absolute flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-white hover:text-[#121212]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Right: Featured Formula(s) in Clip */}
            <div className="flex flex-col justify-between bg-[#FFFDF8] p-6 text-[#121212] md:col-span-6">
              <div>
                <span className="inline-block rounded-full bg-[var(--color-accent-lime)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#121212]">
                  Featured in This Reel
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#121212]">
                  {activeEntry.reel.comboDisplayTitle ||
                    activeEntry.linkedProducts[0]?.name}
                </h3>

                <div className="mt-5 space-y-3">
                  {activeEntry.linkedProducts.map((prod) => {
                    const v = prod.variants[0];
                    if (!v) return null;
                    return (
                      <div
                        key={prod.id}
                        className="flex items-center gap-3.5 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-3.5 shadow-xs"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--color-bg-well)]">
                          <Image
                            src={assetPath(prod.image.url)}
                            alt={prod.name}
                            fill
                            sizes="64px"
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/products/${prod.slug}`}
                            onClick={() => setActiveIndex(null)}
                            className="line-clamp-2 font-display text-xs font-semibold text-[#121212] hover:text-[var(--color-accent-cobalt)]"
                          >
                            {prod.name}
                          </Link>
                          <p className="mt-1 text-xs font-semibold tabular-nums text-[#121212]">
                            {formatINR(v.pricePaise)}{" "}
                            <span className="font-normal text-[var(--color-ink-muted)]">
                              • {v.size}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            addItem(prod, v, 1);
                            toast(`Added ${prod.name} to bag`);
                          }}
                          className="shrink-0 rounded-full bg-[#121212] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[var(--color-accent-cobalt)]"
                        >
                          Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--color-border-subtle)] pt-4">
                <Link
                  href={`/products/${activeEntry.linkedProducts[0]?.slug ?? ""}`}
                  onClick={() => setActiveIndex(null)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent-lime)] py-3 text-xs font-bold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
                >
                  View Full Formula Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
