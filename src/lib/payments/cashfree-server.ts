import { isAdminTestEmail } from "@/lib/payments/cashfree-proxy";

export const CASHFREE_API_VERSION = "2025-01-01";
export const CASHFREE_DIRECT_HOST = "api.cashfree.com";

export function resolveCashfreeApiBase(mode?: string): string {
  return mode === "sandbox"
    ? "https://sandbox.cashfree.com/pg"
    : "https://api.cashfree.com/pg";
}

/**
 * Converts paise to INR numeric value accepted by Cashfree PG Orders API,
 * preserving the ₹1.00 live test override for admin test emails.
 */
export function resolveCashfreeOrderAmountNumber(
  amountPaise: number,
  customerEmail?: string | null
): number {
  if (isAdminTestEmail(customerEmail)) {
    return 1;
  }
  return Math.max(1, Number((amountPaise / 100).toFixed(2)));
}

export function sanitizeCashfreeOrderId(rawId: string): string {
  const cleaned = rawId.replace(/[^A-Za-z0-9_-]/g, "_");
  return cleaned.slice(0, 45) || `HYP_${Date.now()}`;
}

export interface DirectCashfreeOrderResult {
  ok: boolean;
  gatewayOrderId: string;
  cfOrderId?: string;
  paymentSessionId?: string;
  orderStatus?: string;
  mode: "production" | "sandbox";
  error?: string;
}

export async function createCashfreeOrderDirect(params: {
  appId: string;
  secretKey: string;
  envMode?: string;
  gatewayOrderId: string;
  orderNumber?: string;
  amountPaise: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl: string;
}): Promise<DirectCashfreeOrderResult> {
  const mode = params.envMode === "sandbox" ? "sandbox" : "production";
  const baseUrl = resolveCashfreeApiBase(mode);
  const cfOrderKey = sanitizeCashfreeOrderId(params.gatewayOrderId);
  const phoneDigits = params.customerPhone.replace(/\D/g, "").slice(-10);

  if (phoneDigits.length !== 10) {
    return {
      ok: false,
      gatewayOrderId: cfOrderKey,
      mode,
      error: "Valid 10-digit Indian mobile number is required for Cashfree.",
    };
  }

  const customerEmail =
    params.customerEmail.trim() || `${phoneDigits}@customer.shophyphen.in`;
  const orderAmount = resolveCashfreeOrderAmountNumber(
    params.amountPaise,
    customerEmail
  );

  const res = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": CASHFREE_API_VERSION,
      "x-client-id": params.appId,
      "x-client-secret": params.secretKey,
    },
    body: JSON.stringify({
      order_id: cfOrderKey,
      order_amount: orderAmount,
      order_currency: "INR",
      customer_details: {
        customer_id: `cust_${phoneDigits}`,
        customer_name: (params.customerName || "HYPHEN Customer").slice(0, 95),
        customer_email: customerEmail,
        customer_phone: phoneDigits,
      },
      order_meta: {
        return_url: params.returnUrl,
      },
      order_note: `HYPHEN Skincare Order ${params.orderNumber || cfOrderKey}`.slice(
        0,
        200
      ),
    }),
  });

  const data = (await res.json().catch(() => null)) as {
    cf_order_id?: string | number;
    order_id?: string;
    payment_session_id?: string;
    order_status?: string;
    message?: string;
  } | null;

  if (!res.ok || !data?.payment_session_id) {
    return {
      ok: false,
      gatewayOrderId: cfOrderKey,
      mode,
      error:
        data?.message || `Cashfree order creation failed (HTTP ${res.status}).`,
    };
  }

  return {
    ok: true,
    gatewayOrderId: data.order_id || cfOrderKey,
    cfOrderId: data.cf_order_id ? String(data.cf_order_id) : undefined,
    paymentSessionId: data.payment_session_id,
    orderStatus: data.order_status || "ACTIVE",
    mode,
  };
}

export interface DirectCashfreeVerifyResult {
  paid: boolean;
  orderStatus: string;
  cfOrderId?: string;
  paymentId?: string;
  paymentGroup?: string;
  amountRupees?: number;
  rawError?: string;
}

export async function verifyCashfreeOrderDirect(params: {
  appId: string;
  secretKey: string;
  envMode?: string;
  candidates: string[];
}): Promise<DirectCashfreeVerifyResult> {
  const mode = params.envMode === "sandbox" ? "sandbox" : "production";
  const baseUrl = resolveCashfreeApiBase(mode);
  const headers = {
    "Content-Type": "application/json",
    "x-api-version": CASHFREE_API_VERSION,
    "x-client-id": params.appId,
    "x-client-secret": params.secretKey,
  };

  let lastStatus = "UNKNOWN";
  let lastError: string | undefined;

  for (const rawCandidate of params.candidates) {
    const candidate = rawCandidate.trim();
    if (!candidate) continue;

    try {
      const orderRes = await fetch(
        `${baseUrl}/orders/${encodeURIComponent(candidate)}`,
        { headers, cache: "no-store" }
      );
      const orderData = (await orderRes.json().catch(() => null)) as {
        cf_order_id?: string | number;
        order_id?: string;
        order_status?: string;
        order_amount?: number;
        message?: string;
      } | null;

      if (orderData?.order_status) lastStatus = orderData.order_status;
      if (orderData?.message) lastError = orderData.message;

      if (orderRes.ok && orderData?.order_status === "PAID") {
        let paymentId: string | undefined;
        let paymentGroup: string | undefined;

        try {
          const payRes = await fetch(
            `${baseUrl}/orders/${encodeURIComponent(candidate)}/payments`,
            { headers, cache: "no-store" }
          );
          if (payRes.ok) {
            const payments = (await payRes.json().catch(() => [])) as Array<{
              cf_payment_id?: string | number;
              payment_status?: string;
              payment_group?: string;
            }>;
            const successPayment = Array.isArray(payments)
              ? payments.find((p) => p.payment_status === "SUCCESS") || payments[0]
              : undefined;
            if (successPayment?.cf_payment_id) {
              paymentId = String(successPayment.cf_payment_id);
            }
            if (successPayment?.payment_group) {
              paymentGroup = successPayment.payment_group;
            }
          }
        } catch {
          // Optional payment detail fetch failure shouldn't mask verified PAID order
        }

        return {
          paid: true,
          orderStatus: "PAID",
          cfOrderId: orderData.cf_order_id
            ? String(orderData.cf_order_id)
            : undefined,
          paymentId: paymentId || `CF_${candidate}`,
          paymentGroup,
          amountRupees: orderData.order_amount,
        };
      }
    } catch (err) {
      lastError =
        err instanceof Error ? err.message : "Cashfree verification request failed.";
    }
  }

  return {
    paid: false,
    orderStatus: lastStatus,
    rawError: lastError,
  };
}
