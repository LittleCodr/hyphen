"use client";

import Link from "next/link";
import { Check, Heart, Plus, Star } from "lucide-react";
import { useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { ProductVisualFrame } from "@/components/products/ProductVisualFrame";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { formatINR } from "@/lib/pricing/calculator";
import type { Product } from "@/types/commerce";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [added, setAdded] = useState(false);
  const wishlistBtnRef = useRef<HTMLButtonElement>(null);

  const primaryVariant = product.variants[0];
  if (!primaryVariant) return null;

  const hasDiscount =
    primaryVariant.compareAtPricePaise &&
    primaryVariant.compareAtPricePaise > primaryVariant.pricePaise;

  const discountPercent = hasDiscount
    ? Math.round(
        ((primaryVariant.compareAtPricePaise! - primaryVariant.pricePaise) /
          primaryVariant.compareAtPricePaise!) *
          100
      )
    : 0;

  const availableStock = primaryVariant.stockOnHand - primaryVariant.stockReserved;
  const inStock = primaryVariant.isAvailable && availableStock > 0;
  const saved = isWishlisted(product.id);

  const handleQuickAdd = () => {
    if (!inStock) return;
    addItem(product, primaryVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleWishlist = () => {
    toggleWishlist(product.id, product.name);
    if (!prefersReducedMotion() && wishlistBtnRef.current) {
      const { gsap } = getGsap();
      gsap.fromTo(
        wishlistBtnRef.current,
        { scale: 0.8 },
        { scale: 1, duration: 0.35, ease: "back.out(2.5)", clearProps: "transform" }
      );
    }
  };

  const badgeStyle =
    product.badge === "NEW"
      ? "bg-[var(--color-bg-pink)] text-[#121212]"
      : product.badge === "Bestseller"
      ? "bg-[var(--color-accent-lime)] text-[#121212]"
      : "bg-[var(--color-accent-cobalt)] text-white";

  return (
    <article
      className="reveal-item group flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#121212]/25 hover:shadow-[var(--shadow-float)]"
      data-testid={`product-card-${product.slug}`}
    >
      {/* Studio Image Well */}
      <div className="relative m-2.5 aspect-[4/5] overflow-hidden rounded-xl bg-[var(--color-bg-well)]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <ProductVisualFrame
            imageUrl={product.image.url}
            alt={product.image.alt}
            productName={product.name}
            categoryName={product.subtitle}
            sku={primaryVariant.sku}
            size={primaryVariant.size}
            className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        </Link>

        {product.badge && (
          <span
            className={`pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wide shadow-xs ${badgeStyle}`}
          >
            {product.badge}
          </span>
        )}

        <button
          ref={wishlistBtnRef}
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#121212] shadow-xs transition-all duration-200 hover:scale-110 hover:bg-rose-50 active:scale-90"
        >
          <Heart
            className={`h-4 w-4 ${
              saved ? "fill-[#e11d48] text-[#e11d48]" : "text-[#121212]"
            }`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-1.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
            <span className="truncate">{product.subtitle || product.productType}</span>
            {product.reviewCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold normal-case tracking-normal text-[#121212]">
                <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                {product.ratingAverage.toFixed(1)}
                <span className="text-[var(--color-ink-muted)]">
                  ({product.reviewCount})
                </span>
              </span>
            )}
          </div>

          <Link href={`/products/${product.slug}`} className="mt-1 block">
            <h3 className="line-clamp-2 font-display text-[13px] font-medium leading-snug text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1 text-[11px] text-[var(--color-ink-muted)]">
            {product.variants.length > 1
              ? `${product.variants.length} options • ${primaryVariant.size}`
              : primaryVariant.size}
          </p>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-3">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-sm font-semibold tabular-nums text-[#121212]">
              {formatINR(primaryVariant.pricePaise)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs text-[var(--color-ink-muted)] line-through tabular-nums">
                  {formatINR(primaryVariant.compareAtPricePaise!)}
                </span>
                <span className="text-[11px] font-semibold text-[var(--color-status-error)]">
                  ({discountPercent}% OFF)
                </span>
              </>
            )}
          </div>

          {product.variants.length === 1 ? (
            <button
              type="button"
              disabled={!inStock}
              onClick={handleQuickAdd}
              className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:scale-95 disabled:cursor-not-allowed disabled:bg-black/15 disabled:text-black/40 ${
                added
                  ? "bg-[var(--color-accent-lime)] text-[#121212]"
                  : "bg-[#0D2C54] text-white hover:bg-[var(--color-accent-cobalt)]"
              }`}
            >
              {!inStock ? (
                "Sold Out"
              ) : added ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Added
                </>
              ) : (
                <>
                  Add to Bag <Plus className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#121212] px-3.5 py-1.5 text-[11px] font-semibold text-[#121212] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#121212] hover:text-white active:scale-95"
            >
              Select Option
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
