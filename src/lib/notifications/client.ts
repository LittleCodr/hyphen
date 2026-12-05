"use client";

import {
  formatAdRadarTelegram,
  formatCartInitiatedTelegram,
  formatContactFormTelegram,
  formatPaymentInitiatedTelegram,
  formatPaymentSuccessTelegram,
} from "@/lib/notifications/templates";

const OPS_BOT_TOKEN = process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN || "";
const OPS_CHAT_ID = process.env.NEXT_PUBLIC_TELEGRAM_CHAT_ID || "";
const AD_BOT_TOKEN = process.env.NEXT_PUBLIC_VISIT_TELEGRAM_BOT_TOKEN || "";
const AD_CHAT_ID = process.env.NEXT_PUBLIC_VISIT_TELEGRAM_CHAT_ID || OPS_CHAT_ID;

const VISITOR_KEY = "hyphen_visitor_id_v1";
const CART_ADD_COUNT_KEY = "hyphen_cart_add_count_v1";
const ATTRIBUTION_KEY = "hyphen_ad_attribution_v1";

export interface AdAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  fbclid?: string;
  ref?: string;
  landingPage?: string;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "guest";
  }
}

export function incrementCartAddCount(): number {
  if (typeof window === "undefined") return 1;
  try {
    const prev = Number(window.localStorage.getItem(CART_ADD_COUNT_KEY) || "0");
    const next = prev + 1;
    window.localStorage.setItem(CART_ADD_COUNT_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function captureAdAttribution(): AdAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || undefined;
    const utmMedium = params.get("utm_medium") || undefined;
    const utmCampaign = params.get("utm_campaign") || undefined;
    const fbclid = params.get("fbclid") || undefined;
    const ref = params.get("ref") || undefined;

    if (utmSource || utmMedium || utmCampaign || fbclid || ref) {
      const attr: AdAttribution = {
        utmSource,
        utmMedium,
        utmCampaign,
        fbclid,
        ref,
        landingPage: window.location.pathname,
      };
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attr));
      return attr;
    }

    const existing = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    return existing ? (JSON.parse(existing) as AdAttribution) : null;
  } catch {
    return null;
  }
}

async function sendDirectTelegramFallback(text: string, useAdBot = false): Promise<void> {
  if (typeof window === "undefined") return;
  const token = useAdBot ? AD_BOT_TOKEN : OPS_BOT_TOKEN;
  const chatId = useAdBot ? AD_CHAT_ID : OPS_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        chat_id: chatId,
        text: text.length > 4000 ? `${text.slice(0, 3985)}\n...[truncated]` : text,
        disable_web_page_preview: true,
      }),
    });
  } catch {
    // Non-blocking fallback
  }
}

async function postJsonWithFallback(
  endpoint: string,
  payload: Record<string, unknown>,
  fallbackText: string,
  useAdBot = false
): Promise<void> {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify(payload),
    });
    if (res.ok) return;
  } catch {
    // Expected on static GitHub Pages export where /api routes are absent
  }
  await sendDirectTelegramFallback(fallbackText, useAdBot);
}

export function notifyCartInitiatedClient(params: {
  productTitle: string;
  variantTitle: string;
  qty: number;
  itemPriceRupees: number;
  cartSubtotalRupees: number;
  itemsCount: number;
}): void {
  if (typeof window === "undefined") return;
  const visitorId = getOrCreateVisitorId();
  const repeatCount = incrementCartAddCount();
  const attr = captureAdAttribution();
  const screenResolution = `${window.screen.width}x${window.screen.height}`;
  const pageUrl = window.location.pathname;

  const payload = {
    type: "cart_initiated",
    ...params,
    visitorId,
    repeatCount,
    screenResolution,
    pageUrl,
    ...attr,
  };

  const fallbackText = formatCartInitiatedTelegram({
    ...params,
    visitorId,
    repeatCount,
    screenResolution,
    pageUrl,
    utmSource: attr?.utmSource,
    utmMedium: attr?.utmMedium,
    utmCampaign: attr?.utmCampaign,
    fbclid: attr?.fbclid,
  });

  void postJsonWithFallback(
    "/api/send-telegram-notification",
    payload,
    fallbackText,
    false
  );

  if (attr) {
    void trackAdLeadActionClient("add_to_cart", {
      detail: `${params.qty}x ${params.productTitle} (Rs. ${params.itemPriceRupees.toFixed(2)})`,
    });
  }
}

export function notifyPaymentInitiatedClient(params: {
  orderNumber: string;
  gatewayDomain: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  items: Array<{ name: string; size?: string; qty: number; lineTotalRupees: number }>;
  subtotalRupees: number;
  discountRupees: number;
  shippingRupees: number;
  totalRupees: number;
}): void {
  if (typeof window === "undefined") return;
  const visitorId = getOrCreateVisitorId();
  const attr = captureAdAttribution();

  const payload = {
    type: "payment_initiated",
    ...params,
    visitorId,
    ...attr,
  };

  const fallbackText = formatPaymentInitiatedTelegram({
    ...params,
    visitorId,
  });

  void postJsonWithFallback(
    "/api/send-telegram-notification",
    payload,
    fallbackText,
    false
  );

  if (attr) {
    void trackAdLeadActionClient("checkout_step", {
      orderNumber: params.orderNumber,
      amountRupees: params.totalRupees,
      detail: `${params.customerName} (${params.city}) initiated Prepaid Cashfree`,
    });
  }
}

export function notifyPaymentSuccessClientFallback(params: {
  orderNumber: string;
  paymentId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  items: Array<{ name: string; size?: string; qty: number; lineTotalRupees: number }>;
  totalRupees: number;
}): void {
  if (typeof window === "undefined") return;
  const attr = captureAdAttribution();
  const fallbackText = formatPaymentSuccessTelegram({
    ...params,
    brevoDispatched: false,
  });

  void sendDirectTelegramFallback(fallbackText, false);
  if (attr) {
    void sendDirectTelegramFallback(
      formatAdRadarTelegram({
        eventType: "ad_sale_converted",
        visitorId: getOrCreateVisitorId(),
        utmSource: attr.utmSource,
        utmCampaign: attr.utmCampaign,
        fbclid: attr.fbclid,
        orderNumber: params.orderNumber,
        amountRupees: params.totalRupees,
      }),
      true
    );
  }
}

export function notifyContactFormClient(params: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  orderId?: string;
  message: string;
}): Promise<boolean> {
  return (async () => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (res.ok) return true;
    } catch {
      // Static fallback
    }
    await sendDirectTelegramFallback(formatContactFormTelegram(params), false);
    return true;
  })();
}

export async function trackAdLeadActionClient(
  eventType:
    | "page_visit"
    | "pack_selected"
    | "pincode_checked"
    | "add_to_cart"
    | "checkout_step"
    | "contact_completed"
    | "ad_sale_converted",
  extra?: {
    detail?: string;
    orderNumber?: string;
    amountRupees?: number;
  }
): Promise<void> {
  if (typeof window === "undefined") return;
  const attr = captureAdAttribution();
  if (!attr) return;

  const visitorId = getOrCreateVisitorId();
  const pageUrl = window.location.pathname;
  const payload = {
    eventType,
    visitorId,
    pageUrl,
    utmSource: attr.utmSource,
    utmCampaign: attr.utmCampaign,
    fbclid: attr.fbclid,
    ...extra,
  };

  const fallbackText = formatAdRadarTelegram(payload);
  await postJsonWithFallback("/api/track-visit", payload, fallbackText, true);
}
