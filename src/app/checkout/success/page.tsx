"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, PackageCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  getLocalOrder,
  saveLocalOrder,
  verifyCashfreeWithHub,
} from "@/lib/payments/cashfree-proxy";
import {
  markFirestoreOrderPaid,
  updateAbandonedCartStatus,
} from "@/lib/firebase/firestore-sync";
import {
  captureAdAttribution,
  notifyPaymentSuccessClientFallback,
} from "@/lib/notifications/client";
import { formatINR } from "@/lib/pricing/calculator";
import type { Order } from "@/types/commerce";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();

  const orderId =
    searchParams.get("orderId") || searchParams.get("order_id") || "";
  const gatewayOrderId =
    searchParams.get("gatewayOrderId") ||
    searchParams.get("txnid") ||
    orderId;
  const cfOrderId = searchParams.get("cf_order_id") || undefined;
  const paymentIdParam =
    searchParams.get("payment_id") ||
    searchParams.get("cf_payment_id") ||
    undefined;

  const [state, setState] = useState<"verifying" | "confirmed" | "failed">(
    "verifying"
  );
  const [order, setOrder] = useState<Order | null>(null);
  const [resolvedPaymentId, setResolvedPaymentId] = useState<string | null>(
    paymentIdParam ?? null
  );
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (!orderId && !gatewayOrderId) {
      setState("failed");
      setErrorMessage("Missing order reference in confirmation URL.");
      return;
    }

    let cancelled = false;

    async function verifyAndLoadOrder() {
      // Check local cached order first
      const localOrd =
        getLocalOrder(orderId) || getLocalOrder(gatewayOrderId);

      // If already confirmed locally during inline postMessage verification
      if (
        localOrd &&
        (localOrd.status === "confirmed" || localOrd.status === "paid")
      ) {
        if (!cancelled) {
          setOrder(localOrd);
          setResolvedPaymentId(
            localOrd.payment.providerPaymentId || paymentIdParam || null
          );
          setState("confirmed");
        }
        return;
      }

      // Check backend API / Cloudflare Worker verify endpoint
      try {
        const res = await fetch("/api/payments/cashfree-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: localOrd?.id || orderId,
            gatewayOrderId,
            cfOrderId,
            paymentId: paymentIdParam,
            attribution: captureAdAttribution(),
            orderSnapshot: localOrd
              ? {
                  orderNumber: localOrd.orderNumber,
                  customerName: localOrd.shippingAddressSnapshot.name,
                  customerEmail: localOrd.shippingAddressSnapshot.email,
                  customerPhone: localOrd.shippingAddressSnapshot.phone,
                  shippingAddress: `${localOrd.shippingAddressSnapshot.addressLine1}, ${localOrd.shippingAddressSnapshot.city}, ${localOrd.shippingAddressSnapshot.state} ${localOrd.shippingAddressSnapshot.postalCode}`,
                  totalPaise: localOrd.totals.totalPaise,
                  couponCode: localOrd.couponCode,
                  items: localOrd.items.map((i) => ({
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
            const finalPaymentId =
              data.paymentId ||
              data.order?.payment.providerPaymentId ||
              paymentIdParam ||
              `CF_${gatewayOrderId}`;
            const updatedOrder = data.order || localOrd || null;
            if (updatedOrder) {
              updatedOrder.status = "confirmed";
              updatedOrder.payment.status = "captured";
              updatedOrder.payment.providerPaymentId = finalPaymentId;
              updatedOrder.updatedAt = new Date().toISOString();
              saveLocalOrder(updatedOrder);
              if (!data.order) {
                await Promise.allSettled([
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
            }
            return;
          }
        }
      } catch {
        // Ignore if Worker/API unreachable
      }

      // Direct verification against himscience.shop hub (CORS enabled)
      const hub = await verifyCashfreeWithHub(
        localOrd?.payment.providerOrderId || gatewayOrderId,
        orderId
      );

      if (cancelled) return;

      if (hub.paid) {
        const finalPaymentId =
          hub.paymentId || paymentIdParam || `CF_${gatewayOrderId}`;
        if (localOrd) {
          localOrd.status = "confirmed";
          localOrd.payment.status = "captured";
          localOrd.payment.providerPaymentId = finalPaymentId;
          localOrd.updatedAt = new Date().toISOString();
          saveLocalOrder(localOrd);
          setOrder(localOrd);

          await Promise.allSettled([
            markFirestoreOrderPaid(localOrd.id, {
              paymentId: finalPaymentId,
              cfOrderId: hub.cfOrderId || cfOrderId,
              gatewayOrderId,
            }),
            updateAbandonedCartStatus(
              localOrd.shippingAddressSnapshot.phone,
              localOrd.shippingAddressSnapshot.email,
              "paid",
              { orderId: localOrd.id }
            ),
          ]);

          notifyPaymentSuccessClientFallback({
            orderNumber: localOrd.orderNumber,
            paymentId: finalPaymentId,
            customerName: localOrd.shippingAddressSnapshot.name,
            phone: localOrd.shippingAddressSnapshot.phone,
            email: localOrd.shippingAddressSnapshot.email,
            address: `${localOrd.shippingAddressSnapshot.addressLine1}, ${localOrd.shippingAddressSnapshot.city}, ${localOrd.shippingAddressSnapshot.state} ${localOrd.shippingAddressSnapshot.postalCode}`,
            items: localOrd.items.map((i) => ({
              name: i.productName,
              size: i.size,
              qty: i.quantity,
              lineTotalRupees: i.lineTotalPaise / 100,
            })),
            totalRupees: localOrd.totals.totalPaise / 100,
          });
        }
        clearCart();
        setResolvedPaymentId(finalPaymentId);
        setState("confirmed");
      } else {
        setState("failed");
        setErrorMessage(
          hub.rawError ||
            `Payment not confirmed yet (Cashfree status: ${hub.orderStatus}).`
        );
      }
    }

    void verifyAndLoadOrder();

    return () => {
      cancelled = true;
    };
  }, [orderId, gatewayOrderId, cfOrderId, paymentIdParam, clearCart]);

  return (
    <div className="container-editorial py-14 lg:py-20">
      <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--color-border-subtle)] bg-white p-7 shadow-[var(--shadow-soft)] sm:p-10">
        {state === "verifying" && (
          <div className="flex flex-col items-center py-10 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-[var(--color-accent-cobalt)]" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#121212]">
              Confirming Your Payment...
            </h1>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              Verifying Cashfree transaction for reference{" "}
              <span className="font-mono font-semibold">{gatewayOrderId}</span>.
            </p>
          </div>
        )}

        {state === "confirmed" && (
          <div>
            <div className="flex flex-col items-center border-b border-[var(--color-border-subtle)] pb-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent-lime)] text-[#121212]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-clinical)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
                <PackageCheck className="h-3.5 w-3.5" /> Payment Verified via Cashfree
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

                <div className="flex justify-between rounded-2xl bg-[var(--color-bg-well)] p-4 text-sm font-semibold">
                  <span>Total Order Value</span>
                  <span className="tabular-nums">
                    {formatINR(order.totals.totalPaise)}
                  </span>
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
          <div className="flex flex-col items-center py-8 text-center">
            <AlertCircle className="h-12 w-12 text-rose-600" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#121212]">
              Payment Not Completed
            </h1>
            <p className="mt-2 max-w-md text-sm text-[var(--color-ink-secondary)]">
              {errorMessage ||
                "Your payment could not be confirmed yet. Your cart remains saved so you can retry."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/checkout"
                className="rounded-full bg-[var(--color-accent-lime)] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#121212]"
              >
                Return to Checkout
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-[#121212] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#121212]"
              >
                Contact Support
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
        <div className="container-editorial py-20 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#121212]" />
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
