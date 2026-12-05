"use client";

import Link from "next/link";
import { Star, Plus, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { ProductVisualFrame } from "@/components/products/ProductVisualFrame";
import { formatINR } from "@/lib/pricing/calculator";
import type { Product } from "@/types/commerce";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const primaryVariant = product.variants[0];
  if (!primaryVariant) return null;

  const hasDiscount =
    primaryVariant.compareAtPricePaise &&
    primaryVariant.compareAtPricePaise > primaryVariant.pricePaise;
  const availableStock = primaryVariant.stockOnHand - primaryVariant.stockReserved;
  const inStock = primaryVariant.isAvailable && availableStock > 0;

  const handleQuickAdd = () => {
    if (!inStock) return;
    addItem(product, primaryVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article
      className="group flex flex-col border border-[var(--color-border-subtle)] bg-white transition-colors hover:border-[#121212]/40"
      data-testid={`product-card-${product.slug}`}
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-bg-secondary)]"
      >
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#121212]">
            {product.badge}
          </span>
        )}
        <ProductVisualFrame
          imageUrl={product.image.url}
          alt={product.image.alt}
          productName={product.name}
          categoryName={product.subtitle}
          sku={primaryVariant.sku}
          size={primaryVariant.size}
          className="transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
            <span>{product.productType}</span>
            {product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-[#121212]">
                <Star className="h-3 w-3 fill-[#121212] text-[#121212]" />
                {product.ratingAverage.toFixed(1)} ({product.reviewCount})
              </span>
            )}
          </div>

          <Link href={`/products/${product.slug}`} className="mt-1.5 block">
            <h3 className="line-clamp-2 font-display text-sm font-medium leading-snug text-[#121212] group-hover:underline">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            {product.variants.length > 1
              ? `${product.variants.length} options • ${primaryVariant.size}`
              : primaryVariant.size}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tabular-nums text-[#121212]">
              {formatINR(primaryVariant.pricePaise)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[var(--color-ink-muted)] line-through tabular-nums">
                {formatINR(primaryVariant.compareAtPricePaise!)}
              </span>
            )}
          </div>

          {product.variants.length === 1 ? (
            <button
              type="button"
              disabled={!inStock}
              onClick={handleQuickAdd}
              className="inline-flex min-h-[38px] items-center gap-1 bg-[#121212] px-3.5 py-2 text-[11px] font-medium uppercase tracking-wider text-white transition-colors hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:bg-black/25"
            >
              {!inStock ? (
                "Sold Out"
              ) : added ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Added
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" /> Add
                </>
              )}
            </button>
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex min-h-[38px] items-center border border-[#121212] px-3.5 py-2 text-[11px] font-medium uppercase tracking-wider text-[#121212] hover:bg-[#121212] hover:text-white"
            >
              Select
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
