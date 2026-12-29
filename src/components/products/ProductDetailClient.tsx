"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useToast } from "@/components/ui/ToastProvider";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductVisualFrame } from "@/components/products/ProductVisualFrame";
import { ScrollRevealSection } from "@/components/motion/ScrollRevealSection";
import { trackEvent } from "@/lib/analytics/events";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { formatINR } from "@/lib/pricing/calculator";
import { resolveProductFaqs } from "@/lib/seo/product-aeo";
import { assetPath } from "@/lib/utils/paths";
import type { Product, ProductFAQ, Review } from "@/types/commerce";

export function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
  resolvedFaqs,
}: {
  product: Product;
  initialReviews: Review[];
  relatedProducts: Product[];
  resolvedFaqs?: ProductFAQ[];
}) {
  const displayFaqs =
    resolvedFaqs && resolvedFaqs.length > 0
      ? resolvedFaqs
      : resolveProductFaqs(product);
  const router = useRouter();
  const { addItem, closeCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [openAccordion, setOpenAccordion] = useState<string>("actives");
  const [stickyElevated, setStickyElevated] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const pdpScopeRef = useRef<HTMLDivElement>(null);
  const mainImageRef = useRef<HTMLDivElement>(null);
  const stickyBarRef = useRef<HTMLDivElement>(null);
  const mainQtyRef = useRef<HTMLSpanElement>(null);
  const stickyQtyRef = useRef<HTMLSpanElement>(null);
  const wishlistBtnRef = useRef<HTMLButtonElement>(null);
  const accordionBodyRef = useRef<HTMLDivElement>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasQtyChangedRef = useRef(false);

  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState<string | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [allReviewsLoaded, setAllReviewsLoaded] = useState(false);
  const [loadingMoreReviews, setLoadingMoreReviews] = useState(false);
  const [visibleReviewCount, setVisibleReviewCount] = useState(12);
  const [ratingFilter, setRatingFilter] = useState<"all" | "5" | "4" | "low" | "verified">("all");
  const [revName, setRevName] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revBody, setRevBody] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadAllVerifiedReviews = async () => {
    if (allReviewsLoaded || loadingMoreReviews) {
      setVisibleReviewCount((c) => c + 24);
      return;
    }
    setLoadingMoreReviews(true);
    try {
      const res = await fetch(assetPath(`/data/reviews/${product.slug}.json`));
      if (res.ok) {
        const loaded = (await res.json()) as Review[];
        if (Array.isArray(loaded) && loaded.length > 0) {
          setReviews(loaded);
          setAllReviewsLoaded(true);
          setVisibleReviewCount(36);
          return;
        }
      }
      setAllReviewsLoaded(true);
    } catch {
      // Keep initial SSR reviews intact
    } finally {
      setLoadingMoreReviews(false);
    }
  };

  const filteredReviews = reviews.filter((rev) => {
    if (ratingFilter === "5") return rev.rating === 5;
    if (ratingFilter === "4") return rev.rating === 4;
    if (ratingFilter === "low") return rev.rating <= 3;
    if (ratingFilter === "verified") return rev.verifiedPurchase;
    return true;
  });
  const shownReviews = filteredReviews.slice(0, visibleReviewCount);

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

  useEffect(() => {
    const onScroll = () => setStickyElevated(window.scrollY > 180);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      if (pdpScopeRef.current) {
        gsap.from(".pdp-enter", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
      if (stickyBarRef.current) {
        gsap.fromTo(
          stickyBarRef.current,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            delay: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, pdpScopeRef);
    return () => ctx.revert();
  }, [product.id]);

  useEffect(() => {
    if (!hasQtyChangedRef.current) {
      hasQtyChangedRef.current = true;
      return;
    }
    if (prefersReducedMotion()) return;
    const { gsap } = getGsap();
    const targets = [mainQtyRef.current, stickyQtyRef.current].filter(Boolean);
    if (targets.length > 0) {
      gsap.fromTo(
        targets,
        { scale: 1.24 },
        { scale: 1, duration: 0.28, ease: "back.out(2.2)", clearProps: "transform" }
      );
    }
  }, [quantity]);

  useEffect(() => {
    if (!prefersReducedMotion() && mainImageRef.current) {
      const { gsap } = getGsap();
      gsap.fromTo(
        mainImageRef.current,
        { opacity: 0.72, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }, [activeImageIdx]);

  useEffect(() => {
    if (!openAccordion || prefersReducedMotion() || !accordionBodyRef.current) return;
    const { gsap } = getGsap();
    gsap.fromTo(
      accordionBodyRef.current,
      { opacity: 0, y: -6 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" }
    );
  }, [openAccordion]);

  if (!selectedVariant) return null;

  const availableStock = selectedVariant.stockOnHand - selectedVariant.stockReserved;
  const inStock = selectedVariant.isAvailable && availableStock > 0;
  const hasDiscount =
    selectedVariant.compareAtPricePaise &&
    selectedVariant.compareAtPricePaise > selectedVariant.pricePaise;
  const discountPercent = hasDiscount
    ? Math.round(
        ((selectedVariant.compareAtPricePaise! - selectedVariant.pricePaise) /
          selectedVariant.compareAtPricePaise!) *
          100
      )
    : 0;
  const saved = isWishlisted(product.id);

  const gallery =
    product.gallery.length > 0 ? product.gallery : [product.image];

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, selectedVariant, quantity);
    setAddedToBag(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setAddedToBag(false), 1400);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addItem(product, selectedVariant, quantity);
    closeCart();
    router.push("/checkout");
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product.id, product.name);
    if (!prefersReducedMotion() && wishlistBtnRef.current) {
      const { gsap } = getGsap();
      gsap.fromTo(
        wishlistBtnRef.current,
        { scale: 0.85 },
        { scale: 1, duration: 0.4, ease: "back.out(2.6)", clearProps: "transform" }
      );
    }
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
          {product.keyActives.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.keyActives.map((act) => (
                <span
                  key={act.name}
                  className="rounded-full bg-[var(--color-bg-lavender)] px-3.5 py-1 text-xs font-semibold text-[#121212]"
                >
                  {act.name}
                </span>
              ))}
            </div>
          )}
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {product.description}
          </p>
        </div>
      ),
    },
    ...(product.usageInstructions.length > 0 || product.warnings.length > 0
      ? [
          {
            id: "usage",
            title: "How to Use & Safety",
            content: (
              <div className="space-y-4 text-sm">
                <ol className="list-decimal space-y-1.5 pl-5 text-[#121212]">
                  {product.usageInstructions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                {product.warnings.length > 0 && (
                  <div className="rounded-xl bg-[var(--color-bg-warm)] p-3 text-xs text-[var(--color-ink-secondary)]">
                    <strong className="uppercase tracking-wider text-[#121212]">
                      Caution:{" "}
                    </strong>
                    {product.warnings.join(" ")}
                  </div>
                )}
              </div>
            ),
          },
        ]
      : []),
    ...(product.fullIngredients
      ? [
          {
            id: "inci",
            title: "Disclosed Ingredients",
            content: (
              <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                {product.fullIngredients}
              </p>
            ),
          },
        ]
      : []),
    ...(displayFaqs.length > 0
      ? [
          {
            id: "faqs",
            title: "Frequently Asked Questions",
            content: (
              <div className="space-y-4 text-sm">
                {displayFaqs.map((f, i) => (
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
    <div ref={pdpScopeRef} className="pb-32 lg:pb-28">
      {/* Breadcrumbs */}
      <div className="border-b border-[var(--color-border-subtle)] bg-white py-3">
        <nav
          aria-label="Breadcrumb"
          className="container-editorial text-xs text-[var(--color-ink-muted)]"
        >
          <Link href="/" className="transition-colors hover:text-[#121212] hover:underline">Home</Link> /{" "}
          <Link href="/shop" className="transition-colors hover:text-[#121212] hover:underline">Shop</Link> /{" "}
          <span className="font-medium text-[#121212]">{product.name}</span>
        </nav>
      </div>

      {/* Main 2-column Composition */}
      <section className="container-editorial pt-8 lg:pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Gallery with Interactive Zoom */}
          <div className="pdp-enter lg:col-span-6">
            <div
              ref={mainImageRef}
              onMouseMove={(e) => {
                if (!zoomed) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
              }}
              onMouseLeave={() => setZoomed(false)}
              className={`group relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] shadow-[var(--shadow-soft)] transition-shadow duration-300 hover:shadow-[var(--shadow-float)] ${
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                setZoomed((z) => !z);
              }}
            >
              <div
                className="h-full w-full transition-transform duration-300 ease-out"
                style={{
                  transform: zoomed ? "scale(1.65)" : "scale(1)",
                  transformOrigin: zoomOrigin,
                }}
              >
                <ProductVisualFrame
                  imageUrl={gallery[activeImageIdx]?.url ?? product.image.url}
                  alt={gallery[activeImageIdx]?.alt ?? product.image.alt}
                  productName={product.name}
                  categoryName={product.subtitle}
                  sku={selectedVariant.sku}
                  size={selectedVariant.size}
                  priority
                />
              </div>

              {/* Controls Overlay */}
              <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? "Zoom out" : "Zoom in"}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border-subtle)] bg-white/95 px-3.5 text-[11px] font-semibold text-[#121212] shadow-xs transition-all duration-200 hover:scale-105 hover:bg-[#121212] hover:text-white active:scale-95"
                >
                  {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                  {zoomed ? "Reset" : "Zoom"}
                </button>
              </div>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous product image"
                    className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#121212] shadow-xs transition-all duration-200 hover:scale-110 hover:bg-[#121212] hover:text-white active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}
                    aria-label="Next product image"
                    className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#121212] shadow-xs transition-all duration-200 hover:scale-110 hover:bg-[#121212] hover:text-white active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="mt-3.5 flex gap-3 overflow-x-auto pb-1">
                {gallery.map((media, idx) => (
                  <button
                    key={media.url + idx}
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveImageIdx(idx);
                    }}
                    className={`relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-[var(--color-bg-well)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-100 active:scale-95 ${
                      activeImageIdx === idx
                        ? "border-[#121212] ring-2 ring-[#121212]/15 shadow-xs"
                        : "border-transparent opacity-70"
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
          <div className="pdp-enter lg:col-span-6">
            <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] transition-shadow duration-300 hover:shadow-[var(--shadow-float)] sm:p-8 lg:sticky lg:top-24">
              <div className="flex items-start justify-between gap-4">
                <span className="inline-block rounded-full bg-[var(--color-bg-clinical)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent-cobalt)]">
                  {product.productType || product.subtitle}
                </span>

                <button
                  ref={wishlistBtnRef}
                  type="button"
                  onClick={handleWishlistToggle}
                  aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] transition-all duration-200 hover:scale-105 hover:border-[#121212] hover:bg-rose-50 active:scale-90"
                >
                  <Heart
                    className={`h-4 w-4 transition-colors duration-200 ${
                      saved ? "fill-[#e11d48] text-[#e11d48]" : "text-[#121212]"
                    }`}
                  />
                </button>
              </div>

              <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold leading-tight text-[#121212]">
                {product.name}
              </h1>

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
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-black/20"
                        }`}
                      />
                    ))}
                  </span>
                  <span>
                    {product.ratingAverage.toFixed(1)} ({product.reviewCount} verified reviews)
                  </span>
                </a>
              )}

              {/* Price */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-bold tabular-nums text-[#121212]">
                  {formatINR(selectedVariant.pricePaise)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base text-[var(--color-ink-muted)] line-through tabular-nums">
                      {formatINR(selectedVariant.compareAtPricePaise!)}
                    </span>
                    <span className="rounded-full bg-[var(--color-bg-pink)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-status-error)]">
                      {discountPercent}% OFF
                    </span>
                  </>
                )}
                <span className="text-xs text-[var(--color-ink-muted)]">
                  (Incl. of all taxes)
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                {product.shortDescription}
              </p>

              {/* Benefits */}
              {product.benefits.length > 0 && (
                <ul className="mt-4 space-y-1.5">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-xs text-[#121212]">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-status-success)]" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {/* Variant Selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#121212]">
                  Pack Size / Variant:{" "}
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
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                          active
                            ? "border-[#121212] bg-[#121212] text-white shadow-xs"
                            : "border-[var(--color-border-strong)] bg-white text-[#121212] hover:border-[#121212] hover:bg-[var(--color-bg-well)]"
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

              {/* Availability + Free Delivery Promo */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {inStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-sage)] px-3 py-1 text-xs font-semibold text-[var(--color-status-success)]">
                    <Check className="h-3.5 w-3.5" /> In Stock ({availableStock} ready to dispatch)
                  </span>
                ) : (
                  <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-[var(--color-status-error)]">
                    Currently Out of Stock
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)]/55 px-3 py-1 text-xs font-semibold text-[#121212]">
                  <Truck className="h-3.5 w-3.5" /> FREE Delivery • No Min. Order
                </span>
              </div>

              {/* Quantity & CTAs */}
              <div className="mt-6 flex flex-wrap items-stretch gap-3">
                <div className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-well)] px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="cursor-pointer rounded-full p-3 text-[#121212] transition-all duration-150 hover:bg-white hover:shadow-xs active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span
                    ref={mainQtyRef}
                    className="min-w-[2.25rem] text-center text-sm font-semibold tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    disabled={quantity >= 10}
                    aria-label="Increase quantity"
                    className="cursor-pointer rounded-full p-3 text-[#121212] transition-all duration-150 hover:bg-white hover:shadow-xs active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                  data-testid="pdp-add-to-cart"
                  className="flex-1 cursor-pointer rounded-full bg-[var(--color-accent-lime)] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#121212] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-accent-lime-hover)] hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-black/20"
                >
                  {inStock ? (
                    addedToBag ? (
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <Check className="h-3.5 w-3.5" /> Added to Bag
                      </span>
                    ) : (
                      "Add to Bag"
                    )
                  ) : (
                    "Out of Stock"
                  )}
                </button>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleBuyNow}
                  className="cursor-pointer rounded-full bg-[#121212] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-accent-cobalt)] hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Buy Now
                </button>
              </div>

              {/* Pincode Check */}
              <form
                onSubmit={handleCheckPincode}
                className="mt-6 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-4"
              >
                <label
                  htmlFor="pincode-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#121212]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[var(--color-accent-cobalt)]" /> Check Delivery Serviceability
                </label>
                <div className="mt-2.5 flex gap-2">
                  <input
                    id="pincode-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit PIN code"
                    className="flex-1 rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={checkingPin}
                    className="cursor-pointer rounded-full bg-[#121212] px-5 py-2 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-accent-cobalt)] hover:shadow-xs active:scale-95 disabled:opacity-50"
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
                <div className="flex items-center gap-2 rounded-xl border border-transparent bg-[var(--color-bg-well)] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-subtle)] hover:bg-white hover:shadow-xs">
                  <Truck className="h-4 w-4 shrink-0 text-[#121212]" />
                  <span>FREE Delivery on ALL Orders (No Min.)</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-transparent bg-[var(--color-bg-well)] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-subtle)] hover:bg-white hover:shadow-xs">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#121212]" />
                  <span>100% Vegan &amp; PETA Certified</span>
                </div>
              </div>

              {/* Accordions */}
              <div className="mt-7 space-y-2.5">
                {accordions.map((acc) => {
                  const isOpen = openAccordion === acc.id;
                  return (
                    <div
                      key={acc.id}
                      className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] transition-colors duration-200 hover:border-[var(--color-border-strong)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? "" : acc.id)}
                        aria-expanded={isOpen}
                        className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left font-display text-sm font-medium text-[#121212] transition-colors duration-200 hover:bg-white/60"
                      >
                        {acc.title}
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-300 ease-out ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div ref={accordionBodyRef} className="px-5 pb-5">
                          {acc.content}
                        </div>
                      )}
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
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
              Verified Customer Reviews
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#121212]">
              Customer Reviews ({product.reviewCount > 0 ? product.reviewCount : reviews.length})
            </h2>
            {product.reviewCount > 0 && product.ratingAverage > 0 && (
              <div className="mt-3 inline-flex items-center gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-white px-4 py-2.5 shadow-xs">
                <span className="font-display text-2xl font-bold text-[#121212]">
                  {product.ratingAverage.toFixed(1)}
                </span>
                <div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < Math.round(product.ratingAverage)
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-black/20"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    Based on {product.reviewCount} verified customer reviews
                  </p>
                </div>
              </div>
            )}
            <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
              Genuine verified buyer feedback synced from HYPHEN&apos;s customer review ledger.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 space-y-3 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)]"
            >
              <h3 className="font-display text-sm font-semibold">Write a Review</h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-well)] px-3.5 py-2.5 text-xs"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                aria-label="Rating"
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-well)] px-3.5 py-2.5 text-xs"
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
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-well)] px-3.5 py-2.5 text-xs"
              />
              <textarea
                required
                rows={3}
                value={revBody}
                onChange={(e) => setRevBody(e.target.value)}
                placeholder="Share your experience with texture, absorption, and skin feel..."
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-well)] px-3.5 py-2.5 text-xs"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-full bg-[#121212] py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[var(--color-accent-cobalt)] disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {reviews.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: "all", label: `All Loaded (${reviews.length})` },
                    { key: "5", label: "5 ★" },
                    { key: "4", label: "4 ★" },
                    { key: "low", label: "≤ 3 ★" },
                    { key: "verified", label: "Verified Buyers" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setRatingFilter(tab.key);
                      if (!allReviewsLoaded && tab.key !== "all") {
                        void loadAllVerifiedReviews();
                      }
                    }}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                      ratingFilter === tab.key
                        ? "border-[#121212] bg-[#121212] text-white shadow-xs"
                        : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {shownReviews.length === 0 ? (
              <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 text-sm text-[var(--color-ink-muted)]">
                {reviews.length === 0
                  ? "No published reviews for this formula yet. Submit a genuine review after trying it."
                  : "No loaded reviews match this filter."}
              </div>
            ) : (
              <>
                {shownReviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#121212]">
                          {rev.authorName}
                        </span>
                        {rev.verifiedPurchase && (
                          <span className="rounded-full bg-[var(--color-bg-sage)] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--color-status-success)]">
                            Verified Buyer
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
                            i < rev.rating
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "text-black/20"
                          }`}
                        />
                      ))}
                    </div>
                    {rev.title && (
                      <h4 className="mt-2 font-display text-sm font-semibold">{rev.title}</h4>
                    )}
                    <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                      {rev.body}
                    </p>
                  </article>
                ))}

                {(filteredReviews.length > visibleReviewCount ||
                  (!allReviewsLoaded && product.reviewCount > reviews.length)) && (
                  <button
                    type="button"
                    onClick={() => void loadAllVerifiedReviews()}
                    disabled={loadingMoreReviews}
                    className="w-full cursor-pointer rounded-full border border-[#121212] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#121212] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#121212] hover:text-white hover:shadow-sm active:scale-[0.98] disabled:opacity-50"
                  >
                    {loadingMoreReviews
                      ? "Loading Verified Reviews..."
                      : !allReviewsLoaded
                      ? `Load All Verified Reviews (${product.reviewCount} Total)`
                      : `Show More Reviews (${filteredReviews.length - visibleReviewCount} remaining)`}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Visible Answer-First Product FAQs (synced 1:1 with FAQPage JSON-LD) */}
      {displayFaqs.length > 0 && (
        <section className="container-editorial mt-14 border-t border-[var(--color-border-subtle)] pt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
            Product Questions &amp; Usage
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#121212]">
            {product.name} — Frequently Asked Questions
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {displayFaqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5 shadow-[var(--shadow-soft)]"
              >
                <h3 className="font-display text-sm font-semibold text-[#121212]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <ScrollRevealSection className="container-editorial mt-16 border-t border-[var(--color-border-subtle)] pt-14">
          <h2 className="reveal-item font-display text-2xl font-semibold text-[#121212]">
            Pair It With
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </ScrollRevealSection>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <ScrollRevealSection className="container-editorial mt-14 border-t border-[var(--color-border-subtle)] pt-10">
          <h2 className="reveal-item font-display text-lg font-semibold text-[#121212]">
            Recently Viewed
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recentlyViewed.map((item) => (
              <Link
                key={item.slug}
                href={`/products/${item.slug}`}
                className="reveal-item group flex items-center gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-3 transition-all duration-200 hover:-translate-y-1 hover:border-[#121212] hover:shadow-md active:scale-[0.98]"
              >
                <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--color-bg-well)]">
                  {item.imageUrl ? (
                    <Image
                      src={assetPath(item.imageUrl)}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[9px] font-semibold uppercase text-[var(--color-ink-muted)]">
                      SKU
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#121212]">
                    {item.name}
                  </p>
                  <p className="text-xs font-semibold tabular-nums text-[var(--color-accent-cobalt)]">
                    {formatINR(item.pricePaise)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </ScrollRevealSection>
      )}

      {/* Desktop & Mobile Floating Sticky Purchase Capsule Bar */}
      <div
        ref={stickyBarRef}
        data-testid="pdp-sticky-bar"
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-[35] px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] opacity-100 sm:px-6"
      >
        <div
          className={`mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 rounded-3xl border bg-[#FFFDF8]/95 px-4 py-3 backdrop-blur-md transition-all duration-300 sm:rounded-full sm:px-5 ${
            stickyElevated
              ? "border-[#121212]/15 shadow-[0_16px_42px_rgba(18,18,18,0.18)]"
              : "border-[#121212]/10 shadow-[0_12px_36px_rgba(18,18,18,0.13)]"
          }`}
        >
          {/* Product Thumbnail + Name + Variant + Price */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative hidden h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] sm:block">
              {product.image.url && (
                <Image
                  src={assetPath(product.image.url)}
                  alt={product.name}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#121212] sm:text-sm">
                {product.name}
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-sm font-bold tabular-nums text-[#121212]">
                  {formatINR(selectedVariant.pricePaise * quantity)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-[var(--color-ink-muted)] line-through tabular-nums">
                    {formatINR(selectedVariant.compareAtPricePaise! * quantity)}
                  </span>
                )}
                <span className="rounded-full bg-[var(--color-bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-ink-secondary)]">
                  {selectedVariant.name}
                </span>
              </div>
            </div>
          </div>

          {/* Quantity + Add to Bag + Buy Now */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-white px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Sticky decrease quantity"
                data-testid="sticky-qty-minus"
                className="cursor-pointer rounded-full p-2 text-[#121212] transition-all duration-150 hover:bg-[var(--color-bg-well)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span
                ref={stickyQtyRef}
                data-testid="sticky-qty-value"
                className="min-w-[1.5rem] text-center text-xs font-bold tabular-nums"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                disabled={quantity >= 10}
                aria-label="Sticky increase quantity"
                data-testid="sticky-qty-plus"
                className="cursor-pointer rounded-full p-2 text-[#121212] transition-all duration-150 hover:bg-[var(--color-bg-well)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              data-testid="sticky-add-to-cart"
              className="cursor-pointer rounded-full bg-[var(--color-accent-lime)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#121212] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-accent-lime-hover)] hover:shadow-md active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {inStock ? (
                addedToBag ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> Added
                  </span>
                ) : (
                  "Add to Bag"
                )
              ) : (
                "Sold Out"
              )}
            </button>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              data-testid="sticky-buy-now"
              className="hidden cursor-pointer rounded-full bg-[#121212] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-accent-cobalt)] hover:shadow-md active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
