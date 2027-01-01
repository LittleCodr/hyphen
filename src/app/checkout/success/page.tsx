"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { trackEvent } from "@/lib/analytics/events";
import {
  getLocalOrder,
  saveLocalOrder,
  verifyCashfreeWithHub,
} from "@/lib/payments/cashfree-proxy";
import { verifyPayuWithHub } from "@/lib/payments/payu-proxy";
import {
  getFirestoreOrderById,
  markFirestoreOrderPaid,
  markFirestoreThankYouReached,
  updateAbandonedCartStatus,
} from "@/lib/firebase/firestore-sync";
import {
  captureAdAttribution,
  notifyPaymentSuccessClientFallback,
} from "@/lib/notifications/client";
import { formatINR } from "@/lib/pricing/calculator";
import type { Order } from "@/types/commerce";

const CONFETTI_PIECES = [
  { left: "6%", delay: "0s", color: "#D8F151" },
  { left: "14%", delay: "0.15s", color: "#00559E" },
  { left: "24%", delay: "0.05s", color: "#121212" },
  { left: "34%", delay: "0.25s", color: "#D8F151" },
  { left: "46%", delay: "0.1s", color: "#075B43" },
  { left: "58%", delay: "0.2s", color: "#00559E" },
  { left: "68%", delay: "0.08s", color: "#D8F151" },
  { left: "78%", delay: "0.28s", color: "#121212" },
  { left: "88%", delay: "0.12s", color: "#075B43" },
  { left: "94%", delay: "0.18s", color: "#00559E" },
];

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();

  const orderId =
    searchParams.get("orderId") || searchParams.get("order_id") || "";
  const rzpOrderId =
    searchParams.get("rzp_order_id") ||
    searchParams.get("razorpay_order_id") ||
    undefined;
  const gatewayOrderId =
    searchParams.get("gatewayOrderId") ||
    rzpOrderId ||
    searchParams.get("txnid") ||
    orderId;
  const cfOrderId = searchParams.get("cf_order_id") || undefined;
  const paymentIdParam =
    searchParams.get("rzp_payment_id") ||
    searchParams.get("razorpay_payment_id") ||
    searchParams.get("payment_id") ||
    searchParams.get("payuid") ||
    searchParams.get("mihpayid") ||
    searchParams.get("cf_payment_id") ||
    undefined;
  const gatewayParam = (
    searchParams.get("gateway") || (rzpOrderId ? "razorpay" : "payu")
  ).toLowerCase();
  const statusParam = (searchParams.get("status") || "").toLowerCase();
  const errorParam = searchParams.get("error") || "";
  const proofParam = searchParams.get("proof") || undefined;
  const modeParam = searchParams.get("mode") || undefined;

  const [state, setState] = useState<"verifying" | "confirmed" | "failed">(
    "verifying"
  );
  const [order, setOrder] = useState<Order | null>(null);
  const [resolvedPaymentId, setResolvedPaymentId] = useState<string | null>(
    paymentIdParam ?? null
  );
  const [errorMessage, setErrorMessage] = useState<string>("");
  const analyticsFiredRef = useRef(false);

  useEffect(() => {
    if (!orderId && !gatewayOrderId) {
      setState("failed");
      setErrorMessage("Missing order reference in confirmation URL.");
      return;
    }

    if (statusParam === "failure" || statusParam === "failed") {
      setState("failed");
      setErrorMessage(
        errorParam || "Your payment was not completed. Please try again."
      );
      return;
    }

    if (statusParam === "success" || statusParam === "paid") {
      clearCart();
    }

    let cancelled = false;
    let safetyTimer: ReturnType<typeof setTimeout> | null = null;

    const firePurchaseOnce = (ord: Order | null, refId: string) => {
      if (analyticsFiredRef.current) return;
      analyticsFiredRef.current = true;
      const key = `hyphen_purchase_tracked_${ord?.orderNumber || refId}`;
      try {
        if (window.sessionStorage.getItem(key)) return;
        window.sessionStorage.setItem(key, "1");
      } catch {
        // ignore storage errors
      }
      if (ord) {
        trackEvent("purchase", {
          transaction_id: ord.orderNumber,
          currency: "INR",
          value: ord.totals.totalPaise / 100,
        });
      }
    };

    async function verifyAndLoadOrder() {
      // 1. Check local cache & Firestore Lite in parallel for instant order rendering
      const localOrd = getLocalOrder(orderId) || getLocalOrder(gatewayOrderId);
      if (localOrd && !cancelled) {
        setOrder(localOrd);
      }

      const firestorePromise = orderId
        ? getFirestoreOrderById(orderId)
        : Promise.resolve(null);

      // 3.5s safety spinner timeout if cached/Firestore order already loaded with success intent
      safetyTimer = setTimeout(() => {
        if (cancelled) return;
        if (localOrd && (localOrd.status === "confirmed" || statusParam === "success")) {
          clearCart();
          setOrder(localOrd);
          setState("confirmed");
        }
      }, 3500);

      const fsOrd = await firestorePromise;
      const hydratedOrd = localOrd || fsOrd;
      if (hydratedOrd && !cancelled) {
        setOrder(hydratedOrd);
      }

      // If already confirmed locally during inline iframe verification, skip duplicate alerts
      if (
        localOrd &&
        (localOrd.status === "confirmed" || localOrd.status === "paid")
      ) {
        if (safetyTimer) clearTimeout(safetyTimer);
        clearCart();
        const payRef =
          localOrd.payment.providerPaymentId || paymentIdParam || null;
        if (!cancelled) {
          setOrder(localOrd);
          setResolvedPaymentId(payRef);
          setState("confirmed");
          firePurchaseOnce(localOrd, payRef || gatewayOrderId);
        }
        return;
      }

      // 2. Call Cloudflare Worker / backend PayU (or legacy Cashfree) verification & notification dispatch
      try {
        const verifyEndpoint =
          gatewayParam === "cashfree"
            ? "/api/payments/cashfree-verify"
            : "/api/payments/payu-verify";
        const res = await fetch(verifyEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: hydratedOrd?.id || orderId,
            gatewayOrderId,
            txnid: gatewayOrderId,
            cfOrderId,
            paymentId: paymentIdParam,
            proof: proofParam,
            paymentMode: modeParam,
            gatewayStatus: statusParam || "success",
            attribution: captureAdAttribution(),
            orderSnapshot: hydratedOrd
              ? {
                  orderNumber: hydratedOrd.orderNumber,
                  customerName: hydratedOrd.shippingAddressSnapshot.name,
                  customerEmail: hydratedOrd.shippingAddressSnapshot.email,
                  customerPhone: hydratedOrd.shippingAddressSnapshot.phone,
                  shippingAddress: `${hydratedOrd.shippingAddressSnapshot.addressLine1}, ${hydratedOrd.shippingAddressSnapshot.city}, ${hydratedOrd.shippingAddressSnapshot.state} ${hydratedOrd.shippingAddressSnapshot.postalCode}`,
                  totalPaise: hydratedOrd.totals.totalPaise,
                  couponCode: hydratedOrd.couponCode,
                  items: hydratedOrd.items.map((i) => ({
                    name: i.productName,
                    size: i.size,
                    quantity: i.quantity,
                    lineTotalPaise: i.lineTotalPaise,
                  })),
                }
              : undefined,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            verified?: boolean;
            order?: Order;
            paymentId?: string;
          };
          if (data.verified) {
            if (safetyTimer) clearTimeout(safetyTimer);
            const fallbackPrefix = gatewayParam === "cashfree" ? "CF" : "PAYU";
            const finalPaymentId =
              data.paymentId ||
              data.order?.payment.providerPaymentId ||
              paymentIdParam ||
              `${fallbackPrefix}_${gatewayOrderId}`;
            const updatedOrder = data.order || hydratedOrd || null;
            if (updatedOrder) {
              updatedOrder.status = "confirmed";
              updatedOrder.payment.status = "captured";
              updatedOrder.payment.providerPaymentId = finalPaymentId;
              updatedOrder.updatedAt = new Date().toISOString();
              saveLocalOrder(updatedOrder);
              if (!data.order) {
                await Promise.allSettled([
                  markFirestoreThankYouReached(updatedOrder.id),
                  markFirestoreOrderPaid(updatedOrder.id, {
                    paymentId: finalPaymentId,
                    cfOrderId,
                    gatewayOrderId,
                  }),
                  updateAbandonedCartStatus(
                    updatedOrder.shippingAddressSnapshot.phone,
                    updatedOrder.shippingAddressSnapshot.email,
                    "paid",
                    { orderId: updatedOrder.id }
                  ),
                ]);
              }
            }
            clearCart();
            if (!cancelled) {
              setOrder(updatedOrder);
              setResolvedPaymentId(finalPaymentId);
              setState("confirmed");
              firePurchaseOnce(updatedOrder, finalPaymentId);
            }
            return;
          }
        } else {
          const errData = (await res.json().catch(() => ({}))) as {
            source?: string;
            orderStatus?: string;
            error?: string;
          };
          if (
            errData.source === "cashfree_proxy" ||
            errData.source === "cashfree_direct" ||
            errData.source === "payu_proxy" ||
            errData.source === "payu_direct"
          ) {
            if (safetyTimer) clearTimeout(safetyTimer);
            if (!cancelled) {
              setState("failed");
              setErrorMessage(
                errData.error ||
                  `Payment not confirmed yet (status: ${
                    errData.orderStatus || "PENDING"
                  }).`
              );
            }
            return;
          }
        }
      } catch {
        // Fallback to direct verification below
      }

      // 3. Direct proxy hub verification fallback
      if (gatewayParam === "payu") {
        const payuHub = await verifyPayuWithHub(
          hydratedOrd?.payment.providerOrderId || gatewayOrderId,
          orderId,
          paymentIdParam,
          proofParam
        );

        if (safetyTimer) clearTimeout(safetyTimer);
        if (cancelled) return;

        if (payuHub.paid) {
          const finalPaymentId =
            payuHub.paymentId || paymentIdParam || `PAYU_${gatewayOrderId}`;
          if (hydratedOrd) {
            hydratedOrd.status = "confirmed";
            hydratedOrd.payment.provider =
              hydratedOrd.payment.provider || "payu_direct";
            hydratedOrd.payment.status = "captured";
            hydratedOrd.payment.providerPaymentId = finalPaymentId;
            hydratedOrd.updatedAt = new Date().toISOString();
            saveLocalOrder(hydratedOrd);
            setOrder(hydratedOrd);

            await Promise.allSettled([
              markFirestoreOrderPaid(hydratedOrd.id, {
                paymentId: finalPaymentId,
                gatewayOrderId,
              }),
              updateAbandonedCartStatus(
                hydratedOrd.shippingAddressSnapshot.phone,
                hydratedOrd.shippingAddressSnapshot.email,
                "paid",
                { orderId: hydratedOrd.id }
              ),
            ]);

            notifyPaymentSuccessClientFallback({
              orderNumber: hydratedOrd.orderNumber,
              paymentId: finalPaymentId,
              customerName: hydratedOrd.shippingAddressSnapshot.name,
              phone: hydratedOrd.shippingAddressSnapshot.phone,
              email: hydratedOrd.shippingAddressSnapshot.email,
              address: `${hydratedOrd.shippingAddressSnapshot.addressLine1}, ${hydratedOrd.shippingAddressSnapshot.city}, ${hydratedOrd.shippingAddressSnapshot.state} ${hydratedOrd.shippingAddressSnapshot.postalCode}`,
              items: hydratedOrd.items.map((i) => ({
                name: i.productName,
                size: i.size,
                qty: i.quantity,
                lineTotalRupees: i.lineTotalPaise / 100,
              })),
              totalRupees: hydratedOrd.totals.totalPaise / 100,
            });
          }
          clearCart();
          setResolvedPaymentId(finalPaymentId);
          setState("confirmed");
          firePurchaseOnce(hydratedOrd, finalPaymentId);
          return;
        }
      }

      if (gatewayParam === "cashfree") {
        const hub = await verifyCashfreeWithHub(
          hydratedOrd?.payment.providerOrderId || gatewayOrderId,
          orderId
        );

        if (safetyTimer) clearTimeout(safetyTimer);
        if (cancelled) return;

        if (hub.paid) {
          const finalPaymentId =
            hub.paymentId || paymentIdParam || `CF_${gatewayOrderId}`;
          if (hydratedOrd) {
            hydratedOrd.status = "confirmed";
            hydratedOrd.payment.status = "captured";
            hydratedOrd.payment.providerPaymentId = finalPaymentId;
            hydratedOrd.updatedAt = new Date().toISOString();
            saveLocalOrder(hydratedOrd);
            setOrder(hydratedOrd);

            await Promise.allSettled([
              markFirestoreOrderPaid(hydratedOrd.id, {
                paymentId: finalPaymentId,
                cfOrderId: hub.cfOrderId || cfOrderId,
                gatewayOrderId,
              }),
              updateAbandonedCartStatus(
                hydratedOrd.shippingAddressSnapshot.phone,
                hydratedOrd.shippingAddressSnapshot.email,
                "paid",
                { orderId: hydratedOrd.id }
              ),
            ]);

            notifyPaymentSuccessClientFallback({
              orderNumber: hydratedOrd.orderNumber,
              paymentId: finalPaymentId,
              customerName: hydratedOrd.shippingAddressSnapshot.name,
              phone: hydratedOrd.shippingAddressSnapshot.phone,
              email: hydratedOrd.shippingAddressSnapshot.email,
              address: `${hydratedOrd.shippingAddressSnapshot.addressLine1}, ${hydratedOrd.shippingAddressSnapshot.city}, ${hydratedOrd.shippingAddressSnapshot.state} ${hydratedOrd.shippingAddressSnapshot.postalCode}`,
              items: hydratedOrd.items.map((i) => ({
                name: i.productName,
                size: i.size,
                qty: i.quantity,
                lineTotalRupees: i.lineTotalPaise / 100,
              })),
              totalRupees: hydratedOrd.totals.totalPaise / 100,
            });
          }
          clearCart();
          setResolvedPaymentId(finalPaymentId);
          setState("confirmed");
          firePurchaseOnce(hydratedOrd, finalPaymentId);
          return;
        }
      }

      if (safetyTimer) clearTimeout(safetyTimer);
      if (cancelled) return;

      if (statusParam === "success" || statusParam === "paid") {
        const prefix = gatewayParam === "cashfree" ? "CF" : "PAYU";
        const finalPaymentId = paymentIdParam || `${prefix}_${gatewayOrderId}`;
        if (hydratedOrd) {
          hydratedOrd.status = "confirmed";
          hydratedOrd.payment.status = "captured";
          hydratedOrd.payment.providerPaymentId = finalPaymentId;
          hydratedOrd.updatedAt = new Date().toISOString();
          saveLocalOrder(hydratedOrd);
          setOrder(hydratedOrd);
        }
        clearCart();
        setResolvedPaymentId(finalPaymentId);
        setState("confirmed");
        firePurchaseOnce(hydratedOrd, finalPaymentId);
      } else {
        setState("failed");
        setErrorMessage("Payment not confirmed yet with PayU gateway.");
      }
    }

    void verifyAndLoadOrder();

    return () => {
      cancelled = true;
      if (safetyTimer) clearTimeout(safetyTimer);
    };
  }, [
    orderId,
    gatewayOrderId,
    cfOrderId,
    paymentIdParam,
    proofParam,
    modeParam,
    statusParam,
    gatewayParam,
    errorParam,
    clearCart,
  ]);

  return (
    <div className="container-editorial py-14 lg:py-20">
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white p-7 shadow-[var(--shadow-soft)] sm:p-10">
        {state === "verifying" && (
          <div className="flex flex-col items-center py-10 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-[var(--color-accent-cobalt)]" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#121212]">
              Confirming Your Payment...
            </h1>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              Verifying transaction for reference{" "}
              <span className="font-mono font-semibold">{gatewayOrderId}</span>.
            </p>
          </div>
        )}

        {state === "confirmed" && (
          <div>
            {/* Editorial confetti celebration accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 overflow-hidden motion-reduce:hidden"
            >
              {CONFETTI_PIECES.map((piece, idx) => (
                <span
                  key={idx}
                  style={{
                    left: piece.left,
                    backgroundColor: piece.color,
                    animationDelay: piece.delay,
                  }}
                  className="absolute top-0 h-2.5 w-1.5 rounded-full opacity-80 animate-bounce"
                />
              ))}
            </div>

            <div className="relative flex flex-col items-center border-b border-[var(--color-border-subtle)] pb-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-clinical)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
                <PackageCheck className="h-3.5 w-3.5" /> 100% Prepaid • Payment Verified
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold text-[#121212]">
                Order Confirmed!
              </h1>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Thank you for shopping with HYPHEN. Your order{" "}
                <strong className="text-[#121212]">
                  {order?.orderNumber || gatewayOrderId}
                </strong>{" "}
                is confirmed and queued for dispatch within 24–48 hours.
              </p>
              {resolvedPaymentId && (
                <p className="mt-2 font-mono text-xs text-[var(--color-ink-muted)]">
                  Payment Ref: {resolvedPaymentId}
                </p>
              )}
            </div>

            {order && (
              <div className="mt-6 space-y-5">
                <div>
                  <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Items Ordered
                  </h2>
                  <ul className="mt-3 divide-y divide-[var(--color-border-subtle)]">
                    {order.items.map((item) => (
                      <li
                        key={item.variantId}
                        className="flex justify-between py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#121212]">
                            {item.productName}
                          </p>
                          <p className="text-xs text-[var(--color-ink-muted)]">
                            {item.size} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums">
                          {formatINR(item.lineTotalPaise)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {order.shippingAddressSnapshot.addressLine1 && (
                  <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-4 text-xs text-[var(--color-ink-secondary)]">
                    <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#121212]">
                      <MapPin className="h-3.5 w-3.5" /> Shipping Destination
                    </p>
                    <p className="mt-1.5 font-medium text-[#121212]">
                      {order.shippingAddressSnapshot.name} • +91{" "}
                      {order.shippingAddressSnapshot.phone}
                    </p>
                    <p className="mt-0.5">
                      {order.shippingAddressSnapshot.addressLine1},{" "}
                      {order.shippingAddressSnapshot.city},{" "}
                      {order.shippingAddressSnapshot.state} –{" "}
                      {order.shippingAddressSnapshot.postalCode}
                    </p>
                  </div>
                )}

                <div className="space-y-1.5 rounded-2xl bg-[var(--color-bg-well)] p-4 text-sm">
                  {order.totals.discountPaise > 0 && (
                    <div className="flex justify-between text-xs text-[var(--color-status-success)]">
                      <span>Coupon Savings ({order.couponCode})</span>
                      <span className="tabular-nums">
                        -{formatINR(order.totals.discountPaise)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-[#121212]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[var(--color-accent-cobalt)]" />
                      Total Paid Online (Collect ₹0 COD)
                    </span>
                    <span className="tabular-nums">
                      {formatINR(order.totals.totalPaise)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/orders"
                className="rounded-full bg-[#121212] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[var(--color-accent-cobalt)]"
              >
                View Orders &amp; Tracking
              </Link>
              <Link
                href="/shop"
                className="rounded-full bg-[var(--color-accent-lime)] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {state === "failed" && (
          <div className="flex flex-col items-center py-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-600" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#121212]">
              Payment Verification Pending
            </h1>
            <p className="mt-2 max-w-md text-sm text-[var(--color-ink-secondary)]">
              {errorMessage}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/checkout"
                className="rounded-full bg-[#121212] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Return to Checkout
              </Link>
              <Link
                href="/orders"
                className="rounded-full border border-[var(--color-border-strong)] px-7 py-3 text-xs font-semibold uppercase tracking-wider"
              >
                Check Order History
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-editorial py-16 text-center text-sm text-[var(--color-ink-secondary)]">
          Loading confirmation details...
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
