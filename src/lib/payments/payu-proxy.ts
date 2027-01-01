import {
  getLocalOrder,
  isAdminTestEmail,
  listLocalOrders,
  saveLocalOrder,
} from "@/lib/payments/cashfree-proxy";

export const PAYU_DIRECT_HOST = "shophyphen.in";
export const PAYU_DIRECT_HASH_ENDPOINT = "/api/payments/payu-hash";
export const PAYU_DIRECT_VERIFY_ENDPOINT = "/api/payments/payu-verify";
export const PAYU_PROXY_ORIGIN = "https://interniq.org";
export const PAYU_PROXY_HOST = "interniq.org";
export const PAYU_PROXY_PATH = "/payu-proxy/hyphen";
export const PAYU_HASH_ENDPOINT = "https://interniq.org/api/payu/hash";
export const PAYU_VERIFY_ENDPOINT = "https://interniq.org/api/payu/verify";
export const PAYU_DEFAULT_ACTION = "https://secure.payu.in/_payment";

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

export interface BuildPayuProxyUrlParams {
  txnid: string;
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  productinfo: string;
  firstname: string;
  email: string;
  phone: string;
}

/**
 * Builds the https://interniq.org/payu-proxy/hyphen URL so PayU checkout
 * signs via the interniq.org Worker and submits top-level (_top) to
 * secure.payu.in/_payment, avoiding X-Frame-Options blocking while
 * returning to shophyphen.in/checkout/success/.
 */
export function buildPayuProxyPageUrl(params: BuildPayuProxyUrlParams): string {
  const cleanPhone = params.phone.replace(/\D/g, "").slice(-10) || "9999999999";
  const amount = resolvePayuAmountRupees(params.amountPaise, params.email);
  const returnOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "https://shophyphen.in";

  const search = new URLSearchParams({
    txnid: params.txnid,
    orderId: params.orderId,
    amount,
    productinfo: params.productinfo.slice(0, 100),
    firstname: params.firstname.trim().slice(0, 80) || "Customer",
    email: params.email.trim() || `${cleanPhone}@customer.shophyphen.in`,
    phone: cleanPhone,
    udf1: "shophyphen",
    udf2: params.orderId,
    udf3: params.orderNumber,
    udf4: "interniq",
    udf5: returnOrigin,
  });
  return `${PAYU_PROXY_ORIGIN}${PAYU_PROXY_PATH}?${search.toString()}`;
}

export interface PayuHubVerifyResult {
  paid: boolean;
  orderStatus: string;
  paymentId?: string;
  paymentMode?: string;
  amountRupees?: number;
  rawError?: string;
}

/**
 * Verifies PayU transaction status directly against the interniq.org PayU proxy.
 */
export async function verifyPayuWithHub(
  primaryTxnId: string,
  fallbackOrderId?: string,
  paymentId?: string,
  proof?: string
): Promise<PayuHubVerifyResult> {
  const candidates = Array.from(
    new Set(
      [primaryTxnId, fallbackOrderId].filter(
        (v): v is string => typeof v === "string" && v.trim().length > 0
      )
    )
  );

  let lastStatus = "UNKNOWN";
  let lastError: string | undefined;

  const verifyEndpoints = [PAYU_DIRECT_VERIFY_ENDPOINT, PAYU_VERIFY_ENDPOINT];

  for (const endpoint of verifyEndpoints) {
    for (const candidate of candidates) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            txnid: candidate,
            orderId: fallbackOrderId || candidate,
            ...(paymentId ? { paymentId } : {}),
            ...(proof ? { proof } : {}),
          }),
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as {
          success?: boolean;
          verified?: boolean;
          is_paid?: boolean;
          order_status?: string;
          paymentId?: string;
          paymentMode?: string;
          amount?: number;
          error?: string;
        } | null;

        if (data?.order_status) lastStatus = data.order_status;
        if (data?.error) lastError = data.error;

        const isPaid = Boolean(
          res.ok && data && (data.success || data.verified || data.is_paid)
        );
        if (isPaid) {
          return {
            paid: true,
            orderStatus: data?.order_status || "SUCCESS",
            paymentId: data?.paymentId || `PAYU_${candidate}`,
            paymentMode: data?.paymentMode,
            amountRupees: typeof data?.amount === "number" ? data.amount : undefined,
          };
        }
      } catch (err) {
        lastError =
          err instanceof Error ? err.message : "Failed to contact PayU gateway";
      }
    }
  }

  return {
    paid: false,
    orderStatus: lastStatus,
    rawError: lastError,
  };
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

/**
 * Direct full-page top-level POST helper to PayU hosted checkout (bypasses X-Frame-Options).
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
    udf1: payload.udf1 ?? "shophyphen",
    udf2: payload.udf2 ?? "",
    udf3: payload.udf3 ?? "",
    udf4: payload.udf4 ?? "interniq",
    udf5: payload.udf5 ?? "",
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

/**
 * Requests a first-party PayU hash signed with shophyphen.in's merchant
 * credentials from /api/payments/payu-hash and returns the hosted form payload.
 */
export async function fetchDirectPayuPayload(
  params: BuildPayuProxyUrlParams
): Promise<PayuHashPayload> {
  const cleanPhone = params.phone.replace(/\D/g, "").slice(-10) || "9999999999";
  const amount = resolvePayuAmountRupees(params.amountPaise, params.email);
  const res = await fetch(PAYU_DIRECT_HASH_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      txnid: params.txnid,
      orderId: params.orderId,
      orderNumber: params.orderNumber,
      amountPaise: params.amountPaise,
      amount,
      firstname: params.firstname.trim().slice(0, 80) || "Customer",
      email: params.email.trim() || `${cleanPhone}@customer.shophyphen.in`,
      phone: cleanPhone,
      productinfo: params.productinfo.slice(0, 100),
    }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as
    | (PayuHashPayload & { error?: string })
    | null;
  if (!res.ok || !data?.hash || !data?.key) {
    throw new Error(data?.error || "Unable to initialize PayU payment signature.");
  }
  return data;
}
