import {
  getLocalOrder,
  isAdminTestEmail,
  listLocalOrders,
  saveLocalOrder,
} from "@/lib/payments/cashfree-proxy";

export const PAYU_PROXY_ORIGIN = "https://octopusperfume.in";
export const PAYU_PROXY_HOST = "octopusperfume.in";
export const PAYU_PROXY_PATH = "/payu-proxy/hyphen";
export const PAYU_HASH_ENDPOINT = "https://octopusperfumes-api.littlecodr.workers.dev/api/payu/hash";
export const PAYU_VERIFY_ENDPOINT = "https://octopusperfumes-api.littlecodr.workers.dev/api/payu/verify";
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
 * Builds the https://octopusperfume.in/payu-proxy/hyphen URL so PayU checkout
 * signs via lawda-bcc and submits top-level (_top) to secure.payu.in/_payment,
 * avoiding X-Frame-Options blocking while returning to shophyphen.in/checkout/success.
 */
export function buildPayuProxyPageUrl(params: BuildPayuProxyUrlParams): string {
  const cleanPhone = params.phone.replace(/\D/g, "").slice(-10) || "9999999999";
  const amount = resolvePayuAmountRupees(params.amountPaise, params.email);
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
    udf4: "shophyphen",
  });
  return `${PAYU_PROXY_ORIGIN}${PAYU_PROXY_PATH}?${search.toString()}`;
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
    udf4: payload.udf4 ?? "shophyphen",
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
