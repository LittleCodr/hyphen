"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { ProductVisualFrame } from "@/components/products/ProductVisualFrame";
import { WishlistHeart } from "@/components/interactions/WishlistHeart";
import { MorphButton, type MorphState } from "@/components/interactions/MorphButton";
import { useFlyToCart } from "@/components/interactions/FlyToCart";
import { assetPath } from "@/lib/utils/paths";
import { formatINR } from "@/lib/pricing/calculator";
import type { Product } from "@/types/commerce";

export function ProductCard({
  product,
  onQuickView,
}: {
  product: Product;
  onQuickView?: (product: Product, origin: DOMRect) => void;
}) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { fly } = useFlyToCart();

  const [addState, setAddState] = useState<MorphState>("idle");
  const [hover, setHover] = useState(false);
  const mediaRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);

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

  // Second shot for the hover swap — the first gallery image that isn't the hero.
  const secondaryImage = product.gallery.find((g) => g.url !== product.image.url)?.url;

  const handleQuickAdd = () => {
    if (!inStock || addState !== "idle") return;
    setAddState("loading");

    // Fly a clone of the product shot into the cart icon.
    if (mediaRef.current) {
      fly(mediaRef.current, product.image.url ? assetPath(product.image.url) : undefined);
    }

    window.setTimeout(() => {
      addItem(product, primaryVariant, 1);
      setAddState("success");
      window.setTimeout(() => setAddState("idle"), 1400);
    }, 260);
  };

  const badgeStyle =
    product.badge === "NEW"
      ? "bg-[var(--color-bg-pink)] text-[var(--color-ink-primary)]"
      : product.badge === "Bestseller"
      ? "bg-[var(--brand-main)] text-[var(--color-ink-primary)]"
      : "bg-[var(--color-accent-cobalt)] text-white";

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="reveal-item group flex flex-col overflow-hidden border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] shadow-[var(--shadow-soft)] transition-[transform,border-color,box-shadow] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-float)]"
      style={{ borderRadius: "var(--radius-lg)" }}
      data-testid={`product-card-${product.slug}`}
    >
      {/* Studio image well.
          Inner radius = outer (24px) - gutter (10px) = 14px, so the nested
          corners stay concentric instead of matching. */}
      <div
        ref={mediaRef}
        className="relative m-2.5 aspect-[4/5] overflow-hidden bg-[var(--color-bg-well)]"
        style={{ borderRadius: "calc(var(--radius-lg) - 10px)" }}
      >
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <ProductVisualFrame
            imageUrl={product.image.url}
            alt={product.image.alt}
            productName={product.name}
            categoryName={product.subtitle}
            sku={primaryVariant.sku}
            size={primaryVariant.size}
            className={`blend-product transition-transform duration-700 ease-[var(--ease-out-expo)] ${
              hover && secondaryImage ? "scale-[1.02] opacity-0" : "group-hover:scale-[1.06]"
            }`}
          />

          {/* Hover swap: the alternate angle, so shoppers see a second photo
              without having to click. */}
          {secondaryImage ? (
            <Image
              src={assetPath(secondaryImage)}
              alt=""
              aria-hidden="true"
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="blend-product object-cover"
              style={{
                opacity: hover ? 1 : 0,
                transform: hover ? "scale(1.06)" : "scale(1.1)",
                transition:
                  "opacity var(--dur-base) var(--ease-out-soft), transform var(--dur-reveal) var(--ease-out-expo)",
              }}
            />
          ) : null}
        </Link>

        {product.badge && (
          <span
            className={`pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full px-3 py-1 text-[10px] font-semibold tracking-wide shadow-xs ${badgeStyle}`}
          >
            {product.badge}
          </span>
        )}

        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistHeart
            saved={saved}
            onToggle={() => toggleWishlist(product.id, product.name)}
            label={product.name}
          />
        </div>

        {/* Quick view — opens detail without leaving the grid. */}
        {onQuickView ? (
          <button
            type="button"
            onClick={() => {
              const rect = cardRef.current?.getBoundingClientRect();
              if (rect) onQuickView(product, rect);
            }}
            className="absolute inset-x-2.5 bottom-2.5 z-10 rounded-full bg-[var(--color-bg-card)]/94 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-ink-primary)] shadow-[var(--shadow-soft)] backdrop-blur-sm"
            style={{
              opacity: hover ? 1 : 0,
              transform: `translateY(${hover ? 0 : 10}px)`,
              transition:
                "opacity var(--dur-base) var(--ease-out-soft), transform var(--dur-base) var(--ease-out-expo)",
            }}
            tabIndex={hover ? 0 : -1}
          >
            Quick view
          </button>
        ) : null}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-1.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
            <span className="truncate">{product.subtitle || product.productType}</span>
            {product.reviewCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold normal-case tracking-normal text-[var(--color-ink-primary)]">
                <Star className="h-3 w-3 fill-[var(--color-status-warning)] text-[var(--color-status-warning)]" />
                {product.ratingAverage.toFixed(1)}
                <span className="text-[var(--color-ink-muted)]">
                  ({product.reviewCount})
                </span>
              </span>
            )}
          </div>

          <Link href={`/products/${product.slug}`} className="mt-1 block">
            <h3 className="line-clamp-2 font-display text-[13px] font-medium leading-snug text-[var(--color-ink-primary)] transition-colors group-hover:text-[var(--color-accent-cobalt)]">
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
            <span className="text-sm font-semibold tabular-nums text-[var(--color-ink-primary)]">
              {formatINR(primaryVariant.pricePaise)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs tabular-nums text-[var(--color-ink-muted)] line-through">
                  {formatINR(primaryVariant.compareAtPricePaise!)}
                </span>
                <span className="text-[11px] font-semibold text-[var(--color-status-error)]">
                  ({discountPercent}% OFF)
                </span>
              </>
            )}
          </div>

          {product.variants.length === 1 ? (
            <MorphButton
              state={addState}
              onClick={handleQuickAdd}
              disabled={!inStock}
              idleLabel={inStock ? "Add to Bag" : "Sold Out"}
              loadingLabel="Adding"
              successLabel="Added"
              icon={inStock ? <Plus className="h-3.5 w-3.5" /> : null}
              className="min-h-[34px] shrink-0 !px-3.5 !py-1.5 !text-[11px] !tracking-normal"
            />
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className="pressable inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-full border border-[var(--color-ink-primary)] px-3.5 py-1.5 text-[11px] font-semibold text-[var(--color-ink-primary)] transition-colors hover:bg-[var(--color-ink-primary)] hover:text-[var(--color-ink-inverse)]"
            >
              Select Option
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
