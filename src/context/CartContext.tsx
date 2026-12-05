"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics/events";
import { initializeAnonymousAuth } from "@/lib/firebase/firestore-sync";
import {
  captureAdAttribution,
  notifyCartInitiatedClient,
  trackAdLeadActionClient,
} from "@/lib/notifications/client";
import { calculateCartTotals } from "@/lib/pricing/calculator";
import type { CartItem, CartTotals, Coupon, Product, ProductVariant } from "@/types/commerce";

interface CartContextValue {
  items: CartItem[];
  coupon: Coupon | null;
  couponError: string | null;
  totals: CartTotals;
  itemCount: number;
  isOpen: boolean;
  announcement: string;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "hyphen_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartItem[] };
        if (Array.isArray(parsed.items)) setItems(parsed.items);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
    void initializeAnonymousAuth();
    const attr = captureAdAttribution();
    if (attr) {
      void trackAdLeadActionClient("page_visit", {
        detail: `Session attributed (${attr.utmSource || "ad"})`,
      });
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const totals = useMemo(() => calculateCartTotals(items, coupon), [items, coupon]);
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const openCart = useCallback(() => {
    setIsOpen(true);
    trackEvent("view_cart", { item_count: itemCount, value: totals.totalPaise / 100 });
  }, [itemCount, totals.totalPaise]);

  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === variant.id);
        if (existing) {
          return prev.map((i) =>
            i.variantId === variant.id
              ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
              : i
          );
        }
        const nextItem: CartItem = {
          id: variant.id,
          productId: product.id,
          variantId: variant.id,
          slug: product.slug,
          name: product.name,
          variantName: variant.name,
          size: variant.size,
          sku: variant.sku,
          imageUrl: variant.imageUrl || product.image.url,
          unitPricePaise: variant.pricePaise,
          compareAtPricePaise: variant.compareAtPricePaise,
          quantity,
        };
        return [...prev, nextItem];
      });
      setAnnouncement(`Added ${product.name} (${variant.size}) to bag.`);
      setIsOpen(true);
      const projectedSubtotalPaise =
        totals.subtotalPaise + variant.pricePaise * quantity;
      const projectedCount = itemCount + quantity;
      notifyCartInitiatedClient({
        productTitle: product.name,
        variantTitle: `${variant.name} (${variant.size})`,
        qty: quantity,
        itemPriceRupees: variant.pricePaise / 100,
        cartSubtotalRupees: projectedSubtotalPaise / 100,
        itemsCount: projectedCount,
      });

      trackEvent("add_to_cart", {
        currency: "INR",
        value: (variant.pricePaise * quantity) / 100,
        items: [{ item_id: variant.sku, item_name: product.name, quantity }],
      });
    },
    [itemCount, totals.subtotalPaise]
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
      setAnnouncement("Removed item from bag.");
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId ? { ...i, quantity: Math.min(20, quantity) } : i
      )
    );
    setAnnouncement("Updated bag quantity.");
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => {
      const removed = prev.find((i) => i.variantId === variantId);
      if (removed) {
        trackEvent("remove_from_cart", {
          currency: "INR",
          value: (removed.unitPricePaise * removed.quantity) / 100,
          items: [{ item_id: removed.sku, item_name: removed.name }],
        });
      }
      return prev.filter((i) => i.variantId !== variantId);
    });
    setAnnouncement("Removed item from bag.");
  }, []);

  const applyCoupon = useCallback(
    async (code: string): Promise<boolean> => {
      setCouponError(null);
      const trimmed = code.trim().toUpperCase();
      if (!trimmed) {
        setCouponError("Enter a coupon code.");
        return false;
      }
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: trimmed,
            subtotalPaise: totals.subtotalPaise,
          }),
        });
        const data = (await res.json()) as {
          valid: boolean;
          coupon?: Coupon;
          error?: string;
        };
        if (!res.ok || !data.valid || !data.coupon) {
          setCouponError(data.error || "Invalid coupon code.");
          return false;
        }
        setCoupon(data.coupon);
        setAnnouncement(`Applied coupon ${data.coupon.code}.`);
        return true;
      } catch {
        setCouponError("Unable to validate coupon right now.");
        return false;
      }
    },
    [totals.subtotalPaise]
  );

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    setCouponError(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    setCouponError(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        coupon,
        couponError,
        totals,
        itemCount,
        isOpen,
        announcement,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
