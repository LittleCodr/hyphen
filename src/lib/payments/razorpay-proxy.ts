import {
  getLocalOrder,
  isAdminTestEmail,
  listLocalOrders,
  saveLocalOrder,
} from "@/lib/payments/cashfree-proxy";

export const RAZORPAY_PROXY_ORIGIN = "https://octopusperfume.in";
export const RAZORPAY_PROXY_HOST = "octopusperfume.in";
export const RAZORPAY_IFRAME_PROXY_PATH = "/razorpay-proxy";
export const RAZORPAY_CREATE_ORDER_ENDPOINT =
  "https://octopusperfume.in/api/razorpay/create-order";
export const RAZORPAY_VERIFY_ENDPOINT =
  "https://octopusperfume.in/api/razorpay/verify";
export const RAZORPAY_CHECKOUT_JS =
  "https://checkout.razorpay.com/v1/checkout.js";
export const RAZORPAY_BRAND_LOGO = "https://shophyphen.in/icon-512x512.png";

export { getLocalOrder, isAdminTestEmail, listLocalOrders, saveLocalOrder };

/**
 * Converts paise into INR Rupees expected by the lawda-bcc (octopusperfume.in)
 * Razorpay order creator, keeping the ₹1 test override for admin emails.
 */
export function resolveRazorpayAmountRupees(
  amountPaise: number,
  customerEmail?: string | null
): number {
  if (isAdminTestEmail(customerEmail)) {
    return 1;
  }
  return Math.max(1, Number((amountPaise / 100).toFixed(2)));
}

export interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: {
      error?: { description?: string; reason?: string; code?: string };
    }) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

let sdkLoadPromise: Promise<void> | null = null;

/**
 * Loads Razorpay Standard Checkout JS once and reuses the shared promise across mount & submit.
 */
export function preloadRazorpaySdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (typeof window.Razorpay === "function") return Promise.resolve();
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_JS}"]`
    );
    if (existing) {
      if (typeof window.Razorpay === "function") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          sdkLoadPromise = null;
          reject(new Error("Failed to load Razorpay Checkout SDK."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = RAZORPAY_CHECKOUT_JS;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error("Failed to load Razorpay Checkout SDK."));
    };
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export interface BuildRazorpayIframeUrlParams {
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  currency?: string;
  key?: string;
  razorpayOrderId?: string;
  description: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl?: string;
}

/**
 * Builds the cross-origin octopusperfume.in /razorpay-proxy URL embedded inside
 * shophyphen.in checkout's <iframe> so Razorpay opens under octopusperfume.in while
 * displaying HYPHEN Skincare branding and posting payment status via postMessage.
 */
export function buildRazorpayIframeProxyUrl(
  params: BuildRazorpayIframeUrlParams
): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://shophyphen.in";
  const resolvedReturnUrl = params.returnUrl || `${origin}/checkout/success`;
  const cleanPhone = params.customerPhone.replace(/\D/g, "").slice(-10);

  const search = new URLSearchParams({
    orderId: params.orderId,
    orderNumber: params.orderNumber,
    amount: String(Math.max(100, Math.round(params.amountPaise))),
    currency: params.currency || "INR",
    name: params.customerName.trim() || "Customer",
    email: params.customerEmail.trim(),
    phone: cleanPhone,
    description: (
      params.description || `HYPHEN Skincare Order #${params.orderNumber}`
    ).slice(0, 250),
    brandName: "HYPHEN Skincare",
    brandLogo: RAZORPAY_BRAND_LOGO,
    themeColor: "#121212",
    returnUrl: resolvedReturnUrl,
  });

  if (params.key) {
    search.set("key", params.key);
  }
  if (params.razorpayOrderId) {
    search.set("razorpayOrderId", params.razorpayOrderId);
  }

  return `${RAZORPAY_PROXY_ORIGIN}${RAZORPAY_IFRAME_PROXY_PATH}?${search.toString()}`;
}

export async function openBrandedRazorpayModal(params: {
  key: string;
  amountPaise: number;
  currency?: string;
  razorpayOrderId: string;
  orderId: string;
  orderNumber: string;
  description: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  onOpened?: () => void;
  onSuccess: (payload: RazorpaySuccessPayload) => void;
  onDismiss: () => void;
  onError: (message: string) => void;
}): Promise<void> {
  await preloadRazorpaySdk();
  if (typeof window === "undefined" || typeof window.Razorpay !== "function") {
    throw new Error(
      "Could not load Razorpay Checkout. Please disable any script blocker and try again."
    );
  }

  let handledOutcome = false;

  const rzp = new window.Razorpay({
    key: params.key,
    amount: Number(params.amountPaise),
    currency: params.currency || "INR",
    name: "HYPHEN Skincare",
    description: (
      params.description || `HYPHEN Skincare Order #${params.orderNumber}`
    ).slice(0, 250),
    image: RAZORPAY_BRAND_LOGO,
    order_id: params.razorpayOrderId,
    prefill: {
      name: params.prefill.name.trim(),
      email: params.prefill.email.trim(),
      contact: params.prefill.contact.trim(),
    },
    notes: {
      order_id: params.orderId,
      order_number: params.orderNumber,
      store: "shophyphen.in",
      brand: "HYPHEN Skincare",
    },
    theme: {
      color: "#121212",
      backdrop_color: "rgba(18, 18, 18, 0.72)",
    },
    modal: {
      confirm_close: true,
      animation: true,
      ondismiss: () => {
        if (!handledOutcome) {
          handledOutcome = true;
          params.onDismiss();
        }
      },
    },
    handler: (response: RazorpaySuccessPayload) => {
      handledOutcome = true;
      params.onSuccess(response);
    },
  });

  rzp.on("payment.failed", (evt) => {
    if (handledOutcome) return;
    handledOutcome = true;
    const reason =
      evt?.error?.description ||
      evt?.error?.reason ||
      "Your bank declined the transaction. Please retry with UPI (GPay, PhonePe, Paytm) or another card.";
    params.onError(reason);
  });

  params.onOpened?.();
  rzp.open();
}
