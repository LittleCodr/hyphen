"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing/calculator";
import { assetPath } from "@/lib/utils/paths";

export default function CartPage() {
  const { items, totals, coupon, updateQuantity, removeItem } = useCart();

  return (
    <div className="container-editorial py-12 pb-32 lg:py-16 lg:pb-32">
      <h1 className="font-display text-[var(--text-h1)] font-semibold text-[#121212]">
        Shopping Bag
      </h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-12 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-bg-lavender)]">
            <ShoppingBag className="h-6 w-6 text-[#121212]" />
          </div>
          <p className="mt-4 font-display text-lg font-semibold">Your bag is empty</p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-[var(--color-accent-lime)] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#121212]"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex items-center gap-5 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-4 shadow-[var(--shadow-soft)]"
              >
                <Link
                  href={`/products/${item.slug}`}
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
                    <span className="text-[10px] font-semibold uppercase text-[var(--color-ink-muted)]">
                      {item.size}
                    </span>
                  )}
                </Link>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-semibold text-[#121212] hover:text-[var(--color-accent-cobalt)]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[var(--color-ink-muted)]">{item.variantName}</p>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-well)]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="px-2.5 py-1"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="px-2.5 py-1"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <p className="font-bold tabular-nums">
                  {formatINR(item.unitPricePaise * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] lg:col-span-4">
            <h2 className="font-display text-base font-semibold">Order Summary</h2>
            <div className="mt-3 rounded-xl bg-[var(--color-bg-sage)] px-3.5 py-2 text-xs font-semibold text-[#15803d]">
              ✓ FREE Pan-India Delivery Included — No Minimum Order!
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotalPaise)}</span>
              </div>
              {coupon && totals.discountPaise > 0 && (
                <div className="flex justify-between text-[var(--color-status-success)]">
                  <span>Coupon ({coupon.code})</span>
                  <span className="tabular-nums">-{formatINR(totals.discountPaise)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-[var(--color-status-success)] tabular-nums">
                  {totals.shippingPaise === 0 ? "FREE" : formatINR(totals.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-3 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totals.totalPaise)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center rounded-full bg-[var(--color-accent-lime)] py-3.5 text-xs font-bold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}

      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6">
          <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 rounded-3xl border border-[#121212]/12 bg-[#FFFDF8]/95 px-5 py-3 shadow-[0_12px_36px_rgba(18,18,18,0.14)] backdrop-blur-md sm:rounded-full">
            <div>
              <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
                {items.reduce((s, i) => s + i.quantity, 0)} items •{" "}
                {totals.shippingPaise === 0 ? "FREE Pan-India Delivery" : `Shipping ${formatINR(totals.shippingPaise)}`}
              </p>
              <p className="text-base font-bold tabular-nums text-[#121212]">
                Total: {formatINR(totals.totalPaise)}
              </p>
            </div>
            <Link
              href="/checkout"
              className="rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
