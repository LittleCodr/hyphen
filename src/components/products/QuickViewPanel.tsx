"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { QuickView } from "@/components/interactions/QuickView";
import { MorphButton, type MorphState } from "@/components/interactions/MorphButton";
import { assetPath } from "@/lib/utils/paths";
import { formatINR } from "@/lib/pricing/calculator";
import type { Product, ProductVariant } from "@/types/commerce";

/**
 * Quick view panel — the full buying decision without leaving the grid:
 * gallery, size options, price, and add-to-bag.
 */
export function QuickViewPanel({
  product,
  originRect,
  onClose,
}: {
  product: Product | null;
  originRect: DOMRect | null;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [variantIdx, setVariantIdx] = useState(0);
  const [imageIdx, setImageIdx] = useState(0);
  const [addState, setAddState] = useState<MorphState>("idle");

  if (!product) return null;

  const variant: ProductVariant | undefined = product.variants[variantIdx];
  const images = [
    product.image.url,
    ...product.gallery.map((g) => g.url).filter((u) => u !== product.image.url),
  ].filter(Boolean);

  const activeImage = images[imageIdx] || product.image.url;
  const inStock =
    !!variant && variant.isAvailable && variant.stockOnHand - variant.stockReserved > 0;

  const hasDiscount =
    variant?.compareAtPricePaise && variant.compareAtPricePaise > variant.pricePaise;

  const handleAdd = () => {
    if (!variant || !inStock || addState !== "idle") return;
    setAddState("loading");
    window.setTimeout(() => {
      addItem(product, variant, 1);
      setAddState("success");
      window.setTimeout(() => {
        setAddState("idle");
        onClose();
      }, 900);
    }, 240);
  };

  return (
    <QuickView
      open={!!product}
      onClose={onClose}
      originRect={originRect}
      title={`Quick view: ${product.name}`}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div
            className="card-inner relative aspect-[4/5] overflow-hidden bg-[var(--color-bg-well)]"
            style={{ borderRadius: "calc(var(--radius-xl) - var(--pad-card-lg))" }}
          >
            {activeImage ? (
              <Image
                key={activeImage}
                src={assetPath(activeImage)}
                alt={product.image.alt || product.name}
                fill
                sizes="(min-width: 768px) 40vw, 90vw"
                className="blend-product object-cover"
                style={{ animation: "fade-in var(--dur-base) var(--ease-out-soft) both" }}
              />
            ) : null}
          </div>

          {images.length > 1 ? (
            <div className="carousel-mask mt-3 flex gap-2 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setImageIdx(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-current={i === imageIdx}
                  className="relative h-16 w-14 shrink-0 overflow-hidden border transition-colors"
                  style={{
                    borderRadius: "var(--radius-sm)",
                    borderColor:
                      i === imageIdx
                        ? "var(--color-ink-primary)"
                        : "var(--color-border-subtle)",
                  }}
                >
                  <Image
                    src={assetPath(img)}
                    alt=""
                    fill
                    sizes="56px"
                    className="blend-product object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Detail */}
        <div className="flex flex-col">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
            {product.subtitle || product.productType}
          </p>

          <h3 className="mt-1.5 font-display text-[var(--text-h3)] leading-snug">
            {product.name}
          </h3>

          {product.reviewCount > 0 ? (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-secondary)]">
              <Star className="h-3.5 w-3.5 fill-[var(--color-status-warning)] text-[var(--color-status-warning)]" />
              <span className="font-semibold">{product.ratingAverage.toFixed(1)}</span>
              <span className="text-[var(--color-ink-muted)]">
                ({product.reviewCount} reviews)
              </span>
            </p>
          ) : null}

          <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {product.shortDescription || product.description}
          </p>

          {product.variants.length > 1 ? (
            <div className="mt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Size
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantIdx(i)}
                    aria-pressed={i === variantIdx}
                    className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
                    style={{
                      borderColor:
                        i === variantIdx
                          ? "var(--color-ink-primary)"
                          : "var(--color-border-medium)",
                      background:
                        i === variantIdx
                          ? "var(--color-ink-primary)"
                          : "transparent",
                      color:
                        i === variantIdx
                          ? "var(--color-ink-inverse)"
                          : "var(--color-ink-secondary)",
                    }}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-auto pt-5">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-xl font-semibold tabular-nums">
                {variant ? formatINR(variant.pricePaise) : "—"}
              </span>
              {hasDiscount ? (
                <span className="text-sm tabular-nums text-[var(--color-ink-muted)] line-through">
                  {formatINR(variant!.compareAtPricePaise!)}
                </span>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <MorphButton
                state={addState}
                onClick={handleAdd}
                disabled={!inStock}
                idleLabel={inStock ? "Add to Bag" : "Sold Out"}
                loadingLabel="Adding"
                successLabel="Added"
                icon={inStock ? <Plus className="h-4 w-4" /> : null}
              />
              <Link
                href={`/products/${product.slug}`}
                className="text-xs font-semibold uppercase tracking-[0.12em] underline underline-offset-4 hover:text-[var(--color-accent-cobalt)]"
              >
                Full details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </QuickView>
  );
}
