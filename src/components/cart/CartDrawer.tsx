"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";

export function CartDrawer() {
  const {
    items,
    coupon,
    couponError,
    totals,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [codeInput, setCodeInput] = useState("");
  const [applying, setApplying] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (!prefersReducedMotion() && drawerRef.current) {
      const { gsap } = getGsap();
      gsap.fromTo(
        drawerRef.current,
        { x: 40, opacity: 0.7 },
        { x: 0, opacity: 1, duration: 0.32, ease: "power3.out", clearProps: "transform,opacity" }
      );
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const freeShipProgress = Math.min(
    100,
    Math.round(
      ((totals.freeShippingThresholdPaise - totals.amountToFreeShippingPaise) /
        totals.freeShippingThresholdPaise) *
        100
    )
  );

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    const ok = await applyCoupon(codeInput);
    if (ok) setCodeInput("");
    setApplying(false);
  };

  return (
    <div
      className="fixed inset-0 z-[var(--z-drawer)] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={closeCart} />

      <aside
        ref={drawerRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFFDF8] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.1em]">
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="rounded-full p-2 text-[var(--color-ink-muted)] hover:bg-[var(--color-bg-secondary)] hover:text-[#121212]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-warm)] px-6 py-3">
          <p className="text-xs font-medium text-[#121212]">
            {totals.amountToFreeShippingPaise === 0
              ? "Complimentary shipping unlocked!"
              : `Add ${formatINR(totals.amountToFreeShippingPaise)} more for free shipping.`}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/10">
            <div
              className="h-full rounded-full bg-[#121212] transition-all duration-300"
              style={{ width: `${freeShipProgress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-bg-lavender)]">
                <ShoppingBag className="h-7 w-7 text-[#121212]" />
              </div>
              <p className="mt-4 font-display text-base font-medium">
                Your bag is empty
              </p>
              <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                Explore serums, sunscreens, lip care, and barrier essentials.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-6 rounded-full bg-[var(--color-accent-lime)] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
              >
                Shop Bestsellers
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-3"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-bg-well)]"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={assetPath(item.imageUrl)}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-ink-muted)]">
                        {item.size}
                      </span>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium leading-snug text-[#121212] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                          {item.variantName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Remove ${item.name}`}
                        className="h-7 w-7 shrink-0 rounded-full p-1 text-[var(--color-ink-muted)] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-well)]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-xs hover:text-[#121212]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-xs hover:text-[#121212]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold tabular-nums">
                        {formatINR(item.unitPricePaise * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[var(--color-border-subtle)] bg-white px-6 py-5">
            {coupon ? (
              <div className="mb-3 flex items-center justify-between rounded-xl bg-[var(--color-bg-sage)] px-3.5 py-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--color-status-success)]">
                  <Tag className="h-3.5 w-3.5" /> {coupon.code} applied (
                  -{formatINR(totals.discountPaise)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="font-medium text-[#121212] underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleCouponSubmit} className="mb-3 flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (e.g. GLOW10)"
                  className="flex-1 rounded-full border border-[var(--color-border-strong)] px-4 py-2 text-xs uppercase focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="rounded-full border border-[#121212] px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-[#121212] hover:text-white disabled:opacity-50"
                >
                  Apply
                </button>
              </form>
            )}
            {couponError && (
              <p className="mb-2 text-xs text-[var(--color-status-error)]">
                {couponError}
              </p>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--color-ink-secondary)]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotalPaise)}</span>
              </div>
              {totals.discountPaise > 0 && (
                <div className="flex justify-between text-[var(--color-status-success)]">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatINR(totals.discountPaise)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--color-ink-secondary)]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingPaise === 0 ? "FREE" : formatINR(totals.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-2 text-base font-semibold">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatINR(totals.totalPaise)}</span>
              </div>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Inclusive of all taxes (GST). Verified server-side at checkout.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeCart}
                className="flex items-center justify-center rounded-full border border-[#121212] py-3 text-xs font-semibold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-bg-secondary)]"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex items-center justify-center rounded-full bg-[var(--color-accent-lime)] py-3 text-xs font-semibold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
