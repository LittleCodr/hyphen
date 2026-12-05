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
    <div className="container-editorial py-12 lg:py-16">
      <h1 className="font-display text-[var(--text-h1)] font-medium text-[#121212]">
        Shopping Bag
      </h1>

      {items.length === 0 ? (
        <div className="mt-8 border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[var(--color-ink-muted)]" />
          <p className="mt-4 font-display text-lg font-medium">Your bag is empty</p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#121212] px-7 py-3.5 text-xs font-medium uppercase tracking-wider text-white"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)] lg:col-span-8">
            {items.map((item) => (
              <div key={item.variantId} className="flex items-center gap-5 py-5">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative flex h-24 w-20 shrink-0 items-center justify-center bg-[var(--color-bg-secondary)]"
                >
                  {item.imageUrl ? (
                    <Image src={assetPath(item.imageUrl)} alt={item.name} fill className="object-contain p-2" />
                  ) : (
                    <span className="text-[10px] font-semibold uppercase text-[var(--color-ink-muted)]">
                      {item.size}
                    </span>
                  )}
                </Link>
                <div className="flex-1">
                  <Link href={`/products/${item.slug}`} className="font-medium text-[#121212] hover:underline">
                    {item.name}
                  </Link>
                  <p className="text-xs text-[var(--color-ink-muted)]">{item.variantName}</p>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="inline-flex items-center border border-[var(--color-border-strong)]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="px-2.5 py-1"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 text-xs font-medium tabular-nums">{item.quantity}</span>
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
                      className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <p className="font-semibold tabular-nums">
                  {formatINR(item.unitPricePaise * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <aside className="h-fit border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-6 lg:col-span-4">
            <h2 className="font-display text-base font-medium">Order Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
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
                <span className="tabular-nums">
                  {totals.shippingPaise === 0 ? "FREE" : formatINR(totals.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-3 text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totals.totalPaise)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center bg-[#121212] py-3.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#2a2a2a]"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
