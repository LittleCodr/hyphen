"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics/events";

interface WishlistContextValue {
  productIds: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string, productName?: string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "hyphen_wishlist_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [productIds, setProductIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setProductIds(parsed);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(productIds));
    } catch {
      // ignore
    }
  }, [productIds, hydrated]);

  const isWishlisted = useCallback(
    (productId: string) => productIds.includes(productId),
    [productIds]
  );

  const toggleWishlist = useCallback((productId: string, productName?: string) => {
    setProductIds((prev) => {
      const exists = prev.includes(productId);
      if (!exists) {
        trackEvent("add_to_wishlist", {
          items: [{ item_id: productId, item_name: productName || productId }],
        });
        return [productId, ...prev];
      }
      return prev.filter((id) => id !== productId);
    });
  }, []);

  const clearWishlist = useCallback(() => setProductIds([]), []);

  return (
    <WishlistContext.Provider
      value={{ productIds, isWishlisted, toggleWishlist, clearWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
