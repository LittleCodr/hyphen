"use client";

export type CashfreeMode = "production" | "sandbox";

export interface CashfreeCheckoutResult {
  error?: {
    message?: string;
    code?: string;
    type?: string;
  };
  redirect?: boolean;
  paymentDetails?: {
    paymentMessage?: string;
  };
}

interface CashfreeSdkInstance {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget?: "_modal" | "_self" | "_blank" | "_top" | HTMLElement;
  }) => Promise<CashfreeCheckoutResult>;
}

declare global {
  interface Window {
    Cashfree?: (config: { mode: CashfreeMode }) => CashfreeSdkInstance;
  }
}

const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";
let sdkLoadPromise: Promise<void> | null = null;

/**
 * Loads Cashfree's v3 JS SDK once in the browser and reuses the shared promise
 * across mount pre-warming and checkout submission.
 */
export function preloadCashfreeSdk(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  if (typeof window.Cashfree === "function") {
    return Promise.resolve();
  }
  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CASHFREE_SDK_URL}"]`
    );
    if (existing) {
      if (typeof window.Cashfree === "function") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          sdkLoadPromise = null;
          reject(new Error("Failed to load Cashfree checkout SDK."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = CASHFREE_SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error("Failed to load Cashfree checkout SDK."));
    };
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export async function openCashfreeCheckoutModal(params: {
  paymentSessionId: string;
  mode?: CashfreeMode;
  redirectTarget?: "_modal" | "_self";
}): Promise<CashfreeCheckoutResult> {
  await preloadCashfreeSdk();
  if (typeof window === "undefined" || typeof window.Cashfree !== "function") {
    throw new Error("Cashfree Payment Gateway SDK did not initialize.");
  }

  const cashfree = window.Cashfree({
    mode: params.mode === "sandbox" ? "sandbox" : "production",
  });

  return cashfree.checkout({
    paymentSessionId: params.paymentSessionId,
    redirectTarget: params.redirectTarget || "_modal",
  });
}
