import {
  getLocalOrder,
  isAdminTestEmail,
  listLocalOrders,
  saveLocalOrder,
} from "@/lib/payments/cashfree-proxy";

export const PAYU_PROXY_ORIGIN = "https://octopusperfume.in";
export const PAYU_PROXY_HOST = "octopusperfume.in";
export const PAYU_HASH_ENDPOINT = "https://octopusperfume.in/api/payu/hash";
export const PAYU_VERIFY_ENDPOINT = "https://octopusperfume.in/api/payu/verify";
export const PAYU_DEFAULT_ACTION = "https://secure.payu.in/_payment";
export const PAYU_BOLT_SDK_URL = "https://jssdk.payu.in/bolt/bolt.min.js";

export { getLocalOrder, isAdminTestEmail, listLocalOrders, saveLocalOrder };

/**
 * Converts a total in paise to PayU's two-decimal INR string ("1.00" for admin test emails).
 */
export function resolvePayuAmountRupees(
  amountPaise: number,
  customerEmail?: string | null
): string {
  if (isAdminTestEmail(customerEmail)) {
    return "1.00";
  }
  return Math.max(1, amountPaise / 100).toFixed(2);
}

export interface PayuHashPayload {
  action?: string;
  key: string;
  txnid: string;
  hash: string;
  amount: string;
  firstname: string;
  email: string;
  phone: string;
  productinfo: string;
  surl: string;
  furl: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
  service_provider?: string;
}

interface PayuBoltResponse {
  response?: {
    txnStatus?: string;
    status?: string;
    txnid?: string;
    mihpayid?: string;
    paymentId?: string;
    payuMoneyId?: string;
    mode?: string;
    error_Message?: string;
    unmappedstatus?: string;
  };
}

interface PayuBoltInstance {
  launch: (
    data: Record<string, string>,
    handlers: {
      responseHandler: (res: PayuBoltResponse) => void;
      catchException: (err: unknown) => void;
    }
  ) => void;
}

declare global {
  interface Window {
    bolt?: PayuBoltInstance;
  }
}

let boltPromise: Promise<boolean> | null = null;

/**
 * Asynchronously loads PayU Bolt SDK once on client pages and caches readiness.
 */
export function preloadPayuBoltSdk(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }
  if (typeof window.bolt?.launch === "function") {
    return Promise.resolve(true);
  }
  if (boltPromise) {
    return boltPromise;
  }

  boltPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${PAYU_BOLT_SDK_URL}"]`
    );
    if (existing) {
      if (typeof window.bolt?.launch === "function") {
        resolve(true);
        return;
      }
      existing.addEventListener(
        "load",
        () => resolve(typeof window.bolt?.launch === "function"),
        { once: true }
      );
      existing.addEventListener("error", () => resolve(false), { once: true });
      setTimeout(
        () => resolve(typeof window.bolt?.launch === "function"),
        2500
      );
      return;
    }

    const script = document.createElement("script");
    script.id = "payu-bolt-sdk";
    script.src = PAYU_BOLT_SDK_URL;
    script.async = true;
    script.onload = () => resolve(typeof window.bolt?.launch === "function");
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
    setTimeout(() => resolve(typeof window.bolt?.launch === "function"), 3000);
  });

  return boltPromise;
}

/**
 * Falls back to standard PayU full-page POST redirect when Bolt inline popup is unavailable.
 */
export function submitPayuHostedForm(payload: PayuHashPayload): void {
  if (typeof document === "undefined") return;
  const form = document.createElement("form");
  form.method = "POST";
  form.action = payload.action || PAYU_DEFAULT_ACTION;
  form.target = "_top";
  form.style.display = "none";

  const fields: Record<string, string> = {
    key: payload.key,
    txnid: payload.txnid,
    amount: payload.amount,
    productinfo: payload.productinfo,
    firstname: payload.firstname,
    email: payload.email,
    phone: payload.phone,
    surl: payload.surl,
    furl: payload.furl,
    hash: payload.hash,
    udf1: payload.udf1 || "hyphen",
    udf2: payload.udf2 || "",
    udf3: payload.udf3 || "",
    udf4: payload.udf4 || "",
    udf5: payload.udf5 || "",
    service_provider: payload.service_provider || "payu_paisa",
  };

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = String(value ?? "");
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}

export async function launchPayuBoltOrRedirect(
  payload: PayuHashPayload,
  callbacks: {
    onOpened?: () => void;
    onSuccess: (res: {
      txnid: string;
      paymentId: string;
      paymentMode?: string;
    }) => void;
    onCancel: () => void;
    onError: (reason: string) => void;
  }
): Promise<void> {
  // Always use top-level PayU hosted checkout POST because secure.payu.in sets
  // X-Frame-Options: SAMEORIGIN and rejects cross-origin boltFrame embeds.
  callbacks.onOpened?.();
  submitPayuHostedForm(payload);
}
