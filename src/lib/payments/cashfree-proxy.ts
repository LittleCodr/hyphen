import { assetPath } from "@/lib/utils/paths";
import type { Order } from "@/types/commerce";

export const CASHFREE_PROXY_ORIGIN = "https://myinternships.online";
export const CASHFREE_PROXY_HOST = "myinternships.online";

const ADMIN_TEST_EMAILS = new Set(["littlecodr@gmail.com", "hurkinds@gmail.com"]);
const LOCAL_ORDERS_KEY = "hyphen_orders_v1";

export function isAdminTestEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_TEST_EMAILS.has(email.trim().toLowerCase());
}

/**
 * Converts a total in paise to an INR Rupees string compatible with the
 * myinternships.online Cashfree proxy parser (handles admin ₹1.00 live test override
 * and avoids fractional <100 rupees heuristic ambiguity).
 */
export function resolveCashfreeAmountRupees(
  amountPaise: number,
  customerEmail?: string | null
): string {
  if (isAdminTestEmail(customerEmail)) {
    return "1";
  }
  const rupees = Math.max(1, amountPaise / 100);
  if (rupees < 100) {
    return String(Math.round(rupees));
  }
  return String(Number(rupees.toFixed(2)));
}

export function buildCashfreeProxyUrl(params: {
  orderId: string;
  internalOrderId?: string;
  amountPaise: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  productInfo: string;
  embed?: boolean;
}): string {
  const defaultOrigin =
    process.env.NEXT_PUBLIC_SITE_URL || "https://shophyphen.in";
  const origin =
    typeof window !== "undefined" ? window.location.origin : defaultOrigin;

  const returnPath = assetPath("/checkout/success");
  const cancelPath = assetPath("/checkout");

  const returnUrl = `${origin}${returnPath}?orderId=${encodeURIComponent(
    params.internalOrderId || params.orderId
  )}&gatewayOrderId=${encodeURIComponent(params.orderId)}&gateway=cashfree`;
  const cancelUrl = `${origin}${cancelPath}?cancelled=1`;
  const amountStr = resolveCashfreeAmountRupees(
    params.amountPaise,
    params.customerEmail
  );

  const query = new URLSearchParams();
  query.set("gateway", "cashfree");
  query.set("source", "hyphen");
  query.set("brand", "hyphen");
  query.set("order_id", params.orderId);
  query.set("txnid", params.orderId);
  query.set("amount", amountStr);
  query.set("name", params.customerName || "Customer");
  query.set("firstname", params.customerName || "Customer");
  query.set("email", params.customerEmail || "");
  query.set(
    "phone",
    (params.customerPhone || "").replace(/\D/g, "").slice(-10)
  );
  query.set(
    "productinfo",
    params.productInfo || `HYPHEN Skincare Order #${params.orderId}`
  );
  query.set("returnUrl", returnUrl);
  query.set("cancelUrl", cancelUrl);
  if (params.embed !== false) {
    query.set("embed", "true");
  }

  return `${CASHFREE_PROXY_ORIGIN}/cashfree-proxy?${query.toString()}`;
}

export interface CashfreeHubVerifyResult {
  paid: boolean;
  orderStatus: string;
  cfOrderId?: string;
  paymentId?: string;
  amountRupees?: number;
  paymentMethod?: string;
  rawError?: string;
}

/**
 * Verifies payment status directly against the myinternships.online Cashfree hub.
 * Safely retries with fallback order IDs when Cashfree's truncated/prefixed
 * ID differs from the internal order ID.
 */
export async function verifyCashfreeWithHub(
  primaryOrderId: string,
  fallbackOrderId?: string
): Promise<CashfreeHubVerifyResult> {
  const candidates = Array.from(
    new Set(
      [primaryOrderId, fallbackOrderId].filter(
        (v): v is string => typeof v === "string" && v.trim().length > 0
      )
    )
  );

  let lastStatus = "UNKNOWN";
  let lastError: string | undefined;

  for (const candidate of candidates) {
    try {
      const res = await fetch(
        `${CASHFREE_PROXY_ORIGIN}/api/payment/cashfree-verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: candidate }),
          cache: "no-store",
        }
      );
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        is_paid?: boolean;
        order_status?: string;
        orderId?: string;
        cf_order_id?: string | number;
        paymentId?: string;
        payment_id?: string;
        amount?: number;
        paymentMethod?: string;
        payment_method?: string;
        error?: string;
      } | null;

      if (data?.order_status) lastStatus = data.order_status;
      if (data?.error) lastError = data.error;

      const isPaid = Boolean(
        res.ok && data && (data.success || data.is_paid || data.order_status === "PAID")
      );
      if (isPaid) {
        return {
          paid: true,
          orderStatus: data?.order_status || "PAID",
          cfOrderId: data?.cf_order_id ? String(data.cf_order_id) : undefined,
          paymentId: data?.paymentId || data?.payment_id || `CF_${candidate}`,
          amountRupees: typeof data?.amount === "number" ? data.amount : undefined,
          paymentMethod: data?.paymentMethod || data?.payment_method || undefined,
        };
      }
    } catch (err) {
      lastError =
        err instanceof Error ? err.message : "Failed to contact verification hub";
    }
  }

  return {
    paid: false,
    orderStatus: lastStatus,
    rawError: lastError,
  };
}

export function listLocalOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: Order): void {
  if (typeof window === "undefined") return;
  const existing = listLocalOrders().filter(
    (o) => o.id !== order.id && o.orderNumber !== order.orderNumber
  );
  window.localStorage.setItem(
    LOCAL_ORDERS_KEY,
    JSON.stringify([order, ...existing].slice(0, 25))
  );
}

export function getLocalOrder(idOrNumber: string): Order | null {
  const clean = idOrNumber.trim();
  return (
    listLocalOrders().find(
      (o) =>
        o.id === clean ||
        o.orderNumber === clean ||
        o.payment.providerOrderId === clean
    ) ?? null
  );
}
