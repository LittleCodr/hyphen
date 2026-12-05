"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Box,
  Check,
  ChevronDown,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/ToastProvider";
import { ProductBottle3D } from "@/components/three/ProductBottle3D";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductVisualFrame } from "@/components/products/ProductVisualFrame";
import { trackEvent } from "@/lib/analytics/events";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";
import type { Product, Review } from "@/types/commerce";

export function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
}: {
  product: Product;
  initialReviews: Review[];
  relatedProducts: Product[];
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const { toast } = useToast();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [show3D, setShow3D] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>("actives");

  // Pincode serviceability state
  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState<string | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Reviews & submission
  const reviews = initialReviews;
  const [revName, setRevName] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revBody, setRevBody] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Recently viewed
  const [recentlyViewed, setRecentlyViewed] = useState<
    Array<{ slug: string; name: string; imageUrl: string; pricePaise: number }>
  >([]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  useEffect(() => {
    trackEvent("view_item", {
      currency: "INR",
      value: (selectedVariant?.pricePaise ?? 0) / 100,
      items: [{ item_id: selectedVariant?.sku, item_name: product.name }],
    });

    try {
      const key = "hyphen_recently_viewed";
      const prev = JSON.parse(localStorage.getItem(key) || "[]") as Array<{
        slug: string;
        name: string;
        imageUrl: string;
        pricePaise: number;
      }>;
      const others = prev.filter((item) => item.slug !== product.slug);
      setRecentlyViewed(others.slice(0, 4));
      const updated = [
        {
          slug: product.slug,
          name: product.name,
          imageUrl: product.image.url,
          pricePaise: product.variants[0]?.pricePaise ?? 0,
        },
        ...others,
      ].slice(0, 6);
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }, [product, selectedVariant]);

  if (!selectedVariant) return null;

  const availableStock = selectedVariant.stockOnHand - selectedVariant.stockReserved;
  const inStock = selectedVariant.isAvailable && availableStock > 0;
  const hasDiscount =
    selectedVariant.compareAtPricePaise &&
    selectedVariant.compareAtPricePaise > selectedVariant.pricePaise;

  const gallery =
    product.gallery.length > 0 ? product.gallery : [product.image];

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, selectedVariant, quantity);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addItem(product, selectedVariant, quantity);
    router.push("/checkout");
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPin(true);
    setPincodeMsg(null);
    try {
      const res = await fetch(
        `/api/shipping/serviceability?pincode=${encodeURIComponent(pincode)}`
      );
      const data = (await res.json()) as { serviceable: boolean; note: string };
      setPincodeMsg(data.note);
    } catch {
      setPincodeMsg("Unable to verify PIN code right now.");
    } finally {
      setCheckingPin(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: revName,
          rating: revRating,
          title: revTitle,
          body: revBody,
        }),
      });
      if (res.ok) {
        toast("Review submitted for moderation.", "success");
        setRevName("");
        setRevTitle("");
        setRevBody("");
      } else {
        const err = (await res.json()) as { error?: string };
        toast(err.error || "Could not submit review.", "error");
      }
    } catch {
      toast("Network error submitting review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const accordions = [
    {
      id: "actives",
      title: "Key Actives & Formulation",
      content: (
        <div className="space-y-3">
          {product.keyActives.map((act) => (
            <div key={act.name} className="flex justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-2 text-sm">
              <div>
                <p className="font-semibold text-[#121212]">{act.name}</p>
                <p className="text-xs text-[var(--color-ink-secondary)]">{act.role}</p>
              </div>
              {act.percentage && (
                <span className="shrink-0 font-mono text-xs font-semibold text-[#121212]">
                  {act.percentage}
                </span>
              )}
            </div>
          ))}
          <p className="pt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {product.description}
          </p>
        </div>
      ),
    },
    {
      id: "usage",
      title: "How to Use & Warnings",
      content: (
        <div className="space-y-4 text-sm">
          <ol className="list-decimal space-y-1.5 pl-5 text-[#121212]">
            {product.usageInstructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          {product.warnings.length > 0 && (
            <div className="bg-[var(--color-bg-warm)] p-3 text-xs text-[var(--color-ink-secondary)]">
              <strong className="uppercase tracking-wider text-[#121212]">Caution: </strong>
              {product.warnings.join(" ")}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "inci",
      title: "Full Ingredient List (INCI)",
      content: (
        <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
          {product.fullIngredients}
        </p>
      ),
    },
    ...(product.faqs.length > 0
      ? [
          {
            id: "faqs",
            title: "Frequently Asked Questions",
            content: (
              <div className="space-y-4 text-sm">
                {product.faqs.map((f, i) => (
                  <div key={i}>
                    <p className="font-semibold text-[#121212]">{f.question}</p>
                    <p className="mt-1 text-[var(--color-ink-secondary)]">{f.answer}</p>
                  </div>
                ))}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="pb-24 lg:pb-16">
      {/* Breadcrumbs */}
      <div className="border-b border-[var(--color-border-subtle)] bg-white py-3">
        <nav aria-label="Breadcrumb" className="container-editorial text-xs text-[var(--color-ink-muted)]">
          <Link href="/" className="hover:underline">Home</Link> /{" "}
          <Link href="/shop" className="hover:underline">Shop</Link> /{" "}
          <span className="text-[#121212]">{product.name}</span>
        </nav>
      </div>

      {/* Main 2-column Composition */}
      <section className="container-editorial pt-8 lg:pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Gallery & 3D */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]">
              {show3D ? (
                <ProductBottle3D
                  modelType={product.threeDModelType}
                  accentHex={product.threeDAccentHex}
                  fallbackImageUrl={product.image.url}
                  fallbackAlt={product.image.alt}
                />
              ) : (
                <ProductVisualFrame
                  imageUrl={gallery[activeImageIdx]?.url ?? product.image.url}
                  alt={gallery[activeImageIdx]?.alt ?? product.image.alt}
                  productName={product.name}
                  categoryName={product.subtitle}
                  sku={selectedVariant.sku}
                  size={selectedVariant.size}
                  priority
                />
              )}

              <button
                type="button"
                onClick={() => setShow3D((s) => !s)}
                className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 border border-[#121212]/20 bg-white/95 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#121212] shadow-sm hover:bg-[#121212] hover:text-white"
              >
                <Box className="h-3.5 w-3.5" />
                {show3D ? "View 2D Photo" : "View 3D Model"}
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto">
                {gallery.map((media, idx) => (
                  <button
                    key={media.url + idx}
                    type="button"
                    onClick={() => {
                      setShow3D(false);
                      setActiveImageIdx(idx);
                    }}
                    className={`relative h-20 w-20 shrink-0 border bg-[var(--color-bg-secondary)] ${
                      !show3D && activeImageIdx === idx
                        ? "border-[#121212]"
                        : "border-[var(--color-border-subtle)]"
                    }`}
                  >
                    <Image
                      src={assetPath(media.url)}
                      alt={media.alt}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase Panel */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-24">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-slate-dark)]">
                {product.productType} • {product.subtitle}
              </p>

              <h1 className="mt-2 font-display text-[var(--text-h1)] font-medium leading-tight text-[#121212]">
                {product.name}
              </h1>

              {/* Rating */}
              {product.reviewCount > 0 && (
                <a
                  href="#reviews"
                  className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#121212] hover:underline"
                >
                  <span className="inline-flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < Math.round(product.ratingAverage)
                            ? "fill-[#121212] text-[#121212]"
                            : "text-black/20"
                        }`}
                      />
                    ))}
                  </span>
                  <span>
                    {product.ratingAverage.toFixed(1)} ({reviews.length || product.reviewCount} verified reviews)
                  </span>
                </a>
              )}

              {/* Price */}
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-2xl font-semibold tabular-nums text-[#121212]">
                  {formatINR(selectedVariant.pricePaise)}
                </span>
                {hasDiscount && (
                  <span className="text-base text-[var(--color-ink-muted)] line-through tabular-nums">
                    {formatINR(selectedVariant.compareAtPricePaise!)}
                  </span>
                )}
                <span className="text-xs text-[var(--color-ink-muted)]">
                  (Incl. of all taxes)
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                {product.shortDescription}
              </p>

              {/* Benefits */}
              <ul className="mt-4 space-y-1.5">
                {product.benefits.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-xs text-[#121212]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-status-success)]" />
                    {b}
                  </li>
                ))}
              </ul>

              {/* Variant Selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#121212]">
                  Select Variant:{" "}
                  <span className="font-normal text-[var(--color-ink-secondary)]">
                    {selectedVariant.name}
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const active = v.id === selectedVariant.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-[#121212] bg-[#121212] text-white"
                            : "border-[var(--color-border-strong)] bg-white text-[#121212] hover:border-[#121212]"
                        }`}
                      >
                        {v.colorHex && (
                          <span
                            className="h-3 w-3 rounded-full border border-black/20"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        )}
                        {v.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability */}
              <p className="mt-4 text-xs font-medium">
                {inStock ? (
                  <span className="text-[var(--color-status-success)]">
                    In Stock ({availableStock} units ready to dispatch)
                  </span>
                ) : (
                  <span className="text-[var(--color-status-error)]">
                    Currently Out of Stock
                  </span>
                )}
              </p>

              {/* Quantity & CTAs */}
              <div className="mt-5 flex flex-wrap items-stretch gap-3">
                <div className="inline-flex items-center border border-[var(--color-border-strong)]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-3 hover:bg-[var(--color-bg-secondary)]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2.5rem] text-center text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="px-3.5 py-3 hover:bg-[var(--color-bg-secondary)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                  data-testid="pdp-add-to-cart"
                  className="flex-1 bg-[#121212] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:bg-black/30"
                >
                  {inStock ? "Add to Bag" : "Out of Stock"}
                </button>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleBuyNow}
                  className="border border-[#121212] bg-white px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#121212] hover:bg-[var(--color-bg-secondary)] disabled:opacity-40"
                >
                  Buy Now
                </button>
              </div>

              {/* Pincode Check */}
              <form
                onSubmit={handleCheckPincode}
                className="mt-6 border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-4"
              >
                <label
                  htmlFor="pincode-input"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212]"
                >
                  <MapPin className="h-3.5 w-3.5" /> Check Delivery Serviceability
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="pincode-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit PIN code"
                    className="flex-1 border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={checkingPin}
                    className="bg-[#121212] px-4 py-2 text-xs font-medium uppercase tracking-wider text-white"
                  >
                    Check
                  </button>
                </div>
                {pincodeMsg && (
                  <p className="mt-2 text-xs text-[var(--color-ink-secondary)]">
                    {pincodeMsg}
                  </p>
                )}
              </form>

              {/* Trust Strip */}
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-[var(--color-ink-secondary)]">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-[#121212]" />
                  <span>Free shipping above ₹499</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#121212]" />
                  <span>100% Authentic & Sealed</span>
                </div>
              </div>

              {/* Accordions */}
              <div className="mt-8 divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
                {accordions.map((acc) => {
                  const isOpen = openAccordion === acc.id;
                  return (
                    <div key={acc.id}>
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? "" : acc.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between py-4 text-left font-display text-sm font-medium text-[#121212]"
                      >
                        {acc.title}
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && <div className="pb-5">{acc.content}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Genuine Reviews */}
      <section
        id="reviews"
        className="container-editorial mt-16 border-t border-[var(--color-border-subtle)] pt-14"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-slate-dark)]">
              Customer Feedback
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-[#121212]">
              Verified Reviews ({reviews.length})
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              All reviews are moderated before publication. No synthetic or incentivized ratings.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 space-y-3 border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-5"
            >
              <h3 className="font-display text-sm font-medium">Write a Review</h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="w-full border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                aria-label="Rating"
                className="w-full border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Good</option>
                <option value={3}>3 Stars — Average</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Poor</option>
              </select>
              <input
                type="text"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={3}
                value={revBody}
                onChange={(e) => setRevBody(e.target.value)}
                placeholder="Share your experience with texture, absorption, and skin feel..."
                className="w-full border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-[#121212] py-2.5 text-xs font-medium uppercase tracking-wider text-white disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {reviews.length === 0 ? (
              <p className="text-sm text-[var(--color-ink-muted)]">
                No published reviews for this formula yet.
              </p>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="border border-[var(--color-border-subtle)] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#121212]">
                        {rev.authorName}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="bg-[var(--color-bg-sage)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-status-success)]">
                          Verified
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[var(--color-ink-muted)]">
                      {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < rev.rating ? "fill-[#121212] text-[#121212]" : "text-black/20"
                        }`}
                      />
                    ))}
                  </div>
                  <h4 className="mt-2 font-display text-sm font-medium">{rev.title}</h4>
                  <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                    {rev.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="container-editorial mt-16 border-t border-[var(--color-border-subtle)] pt-14">
          <h2 className="font-display text-2xl font-medium text-[#121212]">
            Pair It With
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="container-editorial mt-14 border-t border-[var(--color-border-subtle)] pt-10">
          <h2 className="font-display text-lg font-medium text-[#121212]">
            Recently Viewed
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recentlyViewed.map((item) => (
              <Link
                key={item.slug}
                href={`/products/${item.slug}`}
                className="flex items-center gap-3 border border-[var(--color-border-subtle)] p-3 hover:border-[#121212]"
              >
                <div className="relative h-14 w-12 shrink-0 bg-[var(--color-bg-secondary)]">
                  {item.imageUrl ? (
                    <Image
                      src={assetPath(item.imageUrl)}
                      alt={item.name}
                      fill
                      className="object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[9px] font-semibold uppercase text-[var(--color-ink-muted)]">
                      SKU
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#121212]">
                    {item.name}
                  </p>
                  <p className="text-xs font-semibold tabular-nums text-[var(--color-ink-secondary)]">
                    {formatINR(item.pricePaise)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-[var(--color-border-subtle)] bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg lg:hidden">
        <div>
          <p className="text-xs font-medium text-[#121212] line-clamp-1">
            {product.name}
          </p>
          <p className="text-sm font-semibold tabular-nums">
            {formatINR(selectedVariant.pricePaise)}
          </p>
        </div>
        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddToCart}
          className="shrink-0 bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white disabled:opacity-40"
        >
          {inStock ? "Add to Bag" : "Sold Out"}
        </button>
      </div>
    </div>
  );
}
