"use client";

import { getAnalytics, isSupported, logEvent, type Analytics } from "firebase/analytics";
import { getFirebaseClientApp } from "@/lib/firebase/client";

export type AnalyticsEventName =
  | "page_view"
  | "view_item_list"
  | "select_item"
  | "view_item"
  | "search"
  | "add_to_wishlist"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "contact_completed"
  | "add_shipping_info"
  | "add_payment_info"
  | "purchase"
  | "refund"
  | "sign_up"
  | "login"
  | "popup_shown"
  | "popup_dismissed"
  | "popup_converted";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

let cachedAnalyticsPromise: Promise<Analytics | null> | null = null;

async function getClientAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined") return null;
  if (cachedAnalyticsPromise) return cachedAnalyticsPromise;
  cachedAnalyticsPromise = (async () => {
    try {
      const supported = await isSupported();
      if (!supported) return null;
      const app = getFirebaseClientApp();
      return app ? getAnalytics(app) : null;
    } catch {
      return null;
    }
  })();
  return cachedAnalyticsPromise;
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, unknown> = {}
) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...params });
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
  void getClientAnalytics().then((analytics) => {
    if (!analytics) return;
    try {
      (logEvent as (a: Analytics, name: string, p?: Record<string, unknown>) => void)(
        analytics,
        eventName,
        params
      );
    } catch {
      // ignore analytics logging errors
    }
  });
}
