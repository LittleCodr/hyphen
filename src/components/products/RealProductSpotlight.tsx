"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Plus, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";
import type { Product } from "@/types/commerce";

/**
 * Interactive Hero Formula Spotlight displaying real verified HYPHEN products,
 * multiple official gallery images, disclosed actives, and instant bag actions.
 */
export function RealProductSpotlight({ products }: { products: Product[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [addedSlug, setAddedSlug] = useState<string | null>(null);
  const { addItem } = useCart();

  if (products.length === 0) return null;

  const activeProduct = products[selectedIdx] ?? products[0];
  const primaryVariant = activeProduct.variants[0];
  if (!primaryVariant) return null;

  const galleryPhotos = [
    activeProduct.image,
    ...activeProduct.gallery.filter((g) => g.url !== activeProduct.image.url),
  ].slice(0, 4);

  const currentPhoto = galleryPhotos[activePhotoIdx] ?? activeProduct.image;
  const inStock =
    primaryVariant.isAvailable &&
    primaryVariant.stockOnHand - primaryVariant.stockReserved > 0;

  const handleSelectProduct = (idx: number) => {
    setSelectedIdx(idx);
    setActivePhotoIdx(0);
  };

  const handleQuickAdd = () => {
    if (!inStock) return;
    addItem(activeProduct, primaryVariant, 1);
    setAddedSlug(activeProduct.slug);
    setTimeout(() => setAddedSlug(null), 1300);
  };

  return (
    <section className="py-14 lg:py-20">
      <div className="container-editorial">
        <div className="overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-clinical)] p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:p-12">
          {/* Interactive Formula Switcher Tabs */}
          {products.length > 1 && (
            <div className="mb-8 flex flex-wrap items-center gap-2.5">
              {products.map((item, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectProduct(idx)}
                    className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                      active
                        ? "border-[#121212] bg-[#121212] text-white shadow-xs"
                        : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]/40"
                    }`}
                  >
                    <span className="relative h-6 w-6 overflow-hidden rounded-full bg-[var(--color-bg-well)]">
                      <Image
                        src={assetPath(item.image.url)}
                        alt={item.name}
                        fill
                        sizes="24px"
                        className="object-cover"
                      />
                    </span>
                    <span className="max-w-[180px] truncate">
                      {item.name.split("|")[0].split(" - ")[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left: Formula Details & Real Price/Actives */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)] shadow-xs">
                <Sparkles className="h-3.5 w-3.5" /> Hero Formula Spotlight
              </div>

              <h2 className="mt-4 font-display text-[var(--text-h1)] font-semibold leading-tight text-[#121212]">
                {activeProduct.name}
              </h2>

              <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                {activeProduct.description}
              </p>

              {/* Verified Metric & Actives Pills */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-4">
                  <p className="font-display text-lg font-semibold text-[#121212] tabular-nums">
                    {formatINR(primaryVariant.pricePaise)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                    {primaryVariant.size} Pack
                  </p>
                </div>

                {activeProduct.keyActives.slice(0, 2).map((activeItem) => (
                  <div
                    key={activeItem.name}
                    className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-4"
                  >
                    <p className="line-clamp-2 font-display text-xs font-semibold leading-snug text-[#121212]">
                      {activeItem.name}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--color-ink-muted)]">
                      Key Active
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleQuickAdd}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-xs font-semibold tracking-wide transition-colors disabled:opacity-40 ${
                    addedSlug === activeProduct.slug
                      ? "bg-[#121212] text-white"
                      : "bg-[var(--color-accent-lime)] text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
                  }`}
                >
                  {addedSlug === activeProduct.slug ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Bag
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Add to Bag — {formatINR(primaryVariant.pricePaise)}
                    </>
                  )}
                </button>

                <Link
                  href={`/products/${activeProduct.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#121212] bg-white px-6 py-3.5 text-xs font-semibold tracking-wide text-[#121212] transition-colors hover:bg-[#121212] hover:text-white"
                >
                  Inspect Formula <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right: Real Multi-Angle Product Photography */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] sm:aspect-[5/4]">
                <Link
                  href={`/products/${activeProduct.slug}`}
                  className="group block h-full w-full"
                >
                  <Image
                    src={assetPath(currentPhoto.url)}
                    alt={currentPhoto.alt || activeProduct.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-contain p-4 transition-transform duration-500 group-hover:scale-105 sm:p-6"
                  />
                </Link>
                {activeProduct.badge && (
                  <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[var(--color-accent-lime)] px-3 py-1 text-[11px] font-semibold text-[#121212] shadow-xs">
                    {activeProduct.badge}
                  </span>
                )}
              </div>

              {galleryPhotos.length > 1 && (
                <div className="mt-3.5 grid grid-cols-4 gap-3">
                  {galleryPhotos.map((photo, idx) => (
                    <button
                      key={photo.url + idx}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`View image ${idx + 1} of ${activeProduct.name}`}
                      className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white transition-all ${
                        activePhotoIdx === idx
                          ? "border-[#121212] shadow-xs"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={assetPath(photo.url)}
                        alt={photo.alt || activeProduct.name}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
