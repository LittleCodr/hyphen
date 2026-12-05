"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { VERIFIED_PRODUCTS } from "@/data/verified-catalogue.generated";
import { ProductCard } from "@/components/products/ProductCard";

export default function WishlistPage() {
  const { productIds, clearWishlist } = useWishlist();
  const savedProducts = VERIFIED_PRODUCTS.filter((p) => productIds.includes(p.id));

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
            Saved Formulas
          </p>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            Your Wishlist ({savedProducts.length})
          </h1>
        </div>
        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="rounded-full border border-[var(--color-border-strong)] px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-12 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-bg-pink)]">
            <Heart className="h-6 w-6 text-[#121212]" />
          </div>
          <p className="mt-4 font-display text-lg font-semibold">
            Your wishlist is empty
          </p>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Tap the heart on any formula to save it for your routine.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-[var(--color-accent-lime)] px-7 py-3 text-xs font-semibold text-[#121212]"
          >
            Explore All Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
