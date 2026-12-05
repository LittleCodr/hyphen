"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, ShieldCheck, Sparkles, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { trackEvent } from "@/lib/analytics/events";
import {
  CASHFREE_PROXY_HOST,
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
  getLocalOrder,
  isAdminTestEmail,
  saveLocalOrder,
  verifyCashfreeWithHub,
} from "@/lib/payments/cashfree-proxy";
import {
  createFirestoreOrder,
  initializeAnonymousAuth,
  logAbandonedCart,
  markFirestoreOrderPaid,
  saveUserCheckoutProfile,
  updateAbandonedCartStatus,
} from "@/lib/firebase/firestore-sync";
import {
  captureAdAttribution,
  notifyPaymentInitiatedClient,
  notifyPaymentSuccessClientFallback,
  trackAdLeadActionClient,
} from "@/lib/notifications/client";
import { formatINR } from "@/lib/pricing/calculator";
import { shippingAddressSchema } from "@/lib/validation/schemas";
import type { Order } from "@/types/commerce";
import type { z } from "zod";

type AddressFormValues = z.infer<typeof shippingAddressSchema>;

interface ActiveOrderSession {
  orderId: string;
  orderNumber: string;
  gatewayOrderId: string;
  amountPaise: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, coupon, totals, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  const [processing, setProcessing] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isIframeOpen, setIsIframeOpen] = useState(false);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const activeSessionRef = useRef<ActiveOrderSession | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      name: user?.displayName ?? "",
      email: user?.email ?? "",
      country: "IN",
    },
  });

  const watchedEmail = watch("email");
  const watchedPhone = watch("phone");
  const watchedName = watch("name");
  const adminTestActive = isAdminTestEmail(watchedEmail);

  // Silent anonymous Firebase auth + ad funnel checkout ping on mount
  useEffect(() => {
    void initializeAnonymousAuth();
    void trackAdLeadActionClient("checkout_step", {
      amountRupees: totals.totalPaise / 100,
      detail: `Opened Prepaid Checkout (${items.length} items)`,
    });
  }, [items.length, totals.totalPaise]);

  // Debounced real-time abandoned cart capture to Cloud Firestore
  useEffect(() => {
    if (items.length === 0) return;
    const hasEmail = Boolean(watchedEmail && watchedEmail.includes("@"));
    const cleanPhone = (watchedPhone || "").replace(/\D/g, "");
    if (!hasEmail && cleanPhone.length < 10) return;

    const timer = setTimeout(() => {
      void logAbandonedCart({
        email: watchedEmail,
        phone: watchedPhone,
        name: watchedName,
        items,
        subtotalPaise: totals.totalPaise,
        status: "active",
      });
    }, 800);

    return () => clearTimeout(timer);
  }, [watchedEmail, watchedPhone, watchedName, items, totals.totalPaise]);

  // Mobile Safari & iOS body touch scroll lock while Cashfree iframe modal is open
  useEffect(() => {
    if (isIframeOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [isIframeOpen]);

  const finalizeVerifiedOrder = useCallback(
    async (
      session: ActiveOrderSession,
      payload: { paymentId?: string; cfOrderId?: string }
    ) => {
      setIsIframeOpen(false);
      setIframeUrl(null);
      setVerifyingPayment(true);
      setServerError(null);

      try {
        // 1. Try server/Worker verification first (dispatches Brevo email + Telegram Ops/Ad Radar)
        let verifiedOnServer = false;
        let resolvedPaymentId = payload.paymentId;
        const localOrd =
          getLocalOrder(session.orderId) || getLocalOrder(session.gatewayOrderId);

        try {
          const serverVerifyRes = await fetch("/api/payments/cashfree-verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: session.orderId,
              gatewayOrderId: session.gatewayOrderId,
              cfOrderId: payload.cfOrderId,
              paymentId: payload.paymentId,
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

          if (serverVerifyRes.ok) {
            const data = (await serverVerifyRes.json()) as {
              verified?: boolean;
              paymentId?: string;
            };
            verifiedOnServer = Boolean(data.verified);
            if (data.paymentId) resolvedPaymentId = data.paymentId;
          }
        } catch {
          // Expected when deployed without API runtime
        }

        // 2. Fallback/Direct hub verification against himscience.shop (CORS enabled)
        if (!verifiedOnServer) {
          const hub = await verifyCashfreeWithHub(
            session.gatewayOrderId,
            payload.cfOrderId
          );
          if (!hub.paid) {
            throw new Error(
              hub.rawError ||
                `Payment verification pending (status: ${hub.orderStatus}).`
            );
          }
          resolvedPaymentId = hub.paymentId || resolvedPaymentId;
        }

        // 3. Persist confirmed state to Firestore + local storage + mark abandoned cart recovered
        const finalPaymentId = resolvedPaymentId || `CF_${session.orderNumber}`;
        if (localOrd) {
          localOrd.status = "confirmed";
          localOrd.payment.status = "captured";
          localOrd.payment.providerPaymentId = finalPaymentId;
          localOrd.updatedAt = new Date().toISOString();
          saveLocalOrder(localOrd);
        }

        await Promise.allSettled([
          markFirestoreOrderPaid(session.orderId, {
            paymentId: finalPaymentId,
            cfOrderId: payload.cfOrderId,
            gatewayOrderId: session.gatewayOrderId,
          }),
          updateAbandonedCartStatus(
            localOrd?.shippingAddressSnapshot.phone || watchedPhone,
            localOrd?.shippingAddressSnapshot.email || watchedEmail,
            "paid",
            { orderId: session.orderId }
          ),
        ]);

        if (!verifiedOnServer && localOrd) {
          notifyPaymentSuccessClientFallback({
            orderNumber: session.orderNumber,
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
            totalRupees: session.amountPaise / 100,
          });
        }

        trackEvent("purchase", {
          transaction_id: session.orderNumber,
          currency: "INR",
          value: session.amountPaise / 100,
        });

        clearCart();
        toast(`Order ${session.orderNumber} confirmed!`, "success");
        router.push(
          `/checkout/success?orderId=${encodeURIComponent(
            session.orderId
          )}&gatewayOrderId=${encodeURIComponent(
            session.gatewayOrderId
          )}&gateway=cashfree&status=success${
            resolvedPaymentId
              ? `&payment_id=${encodeURIComponent(resolvedPaymentId)}`
              : ""
          }`
        );
      } catch (err) {
        setServerError(
          err instanceof Error
            ? err.message
            : "Payment received, but verification encountered a delay. Please check Orders."
        );
      } finally {
        setVerifyingPayment(false);
        setProcessing(false);
      }
    },
    [clearCart, router, toast, watchedEmail, watchedPhone]
  );

  // Cross-Origin postMessage Listener strictly validated against himscience.shop
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes(CASHFREE_PROXY_HOST)) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== "object") return;

      const msgType = typeof data.type === "string" ? data.type : "";
      const session = activeSessionRef.current;

      if (
        msgType === "CASHFREE_SUCCESS" ||
        msgType === "SEAMLESS_PAYMENT_SUCCESS" ||
        msgType === "RAZORPAY_SUCCESS"
      ) {
        const nestedPayload =
          typeof data.payload === "object" && data.payload !== null
            ? (data.payload as Record<string, unknown>)
            : null;
        const resolvedOrderId =
          (typeof data.orderId === "string" && data.orderId) ||
          (typeof data.order_id === "string" && data.order_id) ||
          session?.gatewayOrderId ||
          "";
        const paymentId =
          (typeof data.payment_id === "string" && data.payment_id) ||
          (typeof data.cf_payment_id === "string" && data.cf_payment_id) ||
          (typeof data.razorpay_payment_id === "string" &&
            data.razorpay_payment_id) ||
          (typeof nestedPayload?.payment_id === "string"
            ? nestedPayload.payment_id
            : undefined);
        const cfOrderId =
          data.cf_order_id !== undefined ? String(data.cf_order_id) : undefined;

        if (session) {
          void finalizeVerifiedOrder(session, { paymentId, cfOrderId });
        } else if (resolvedOrderId) {
          clearCart();
          router.push(
            `/checkout/success?orderId=${encodeURIComponent(
              resolvedOrderId
            )}&gateway=cashfree&status=success`
          );
        }
      } else if (
        msgType === "CASHFREE_DISMISSED" ||
        msgType === "RAZORPAY_DISMISSED" ||
        msgType === "SEAMLESS_PAYMENT_DISMISSED"
      ) {
        setIsIframeOpen(false);
        setIframeUrl(null);
        setProcessing(false);
        toast(
          "Payment window closed. Complete your payment whenever you're ready.",
          "info"
        );
      } else if (
        msgType === "CASHFREE_FAILED" ||
        msgType === "CASHFREE_ERROR" ||
        msgType === "SEAMLESS_PAYMENT_ERROR" ||
        msgType === "RAZORPAY_ERROR"
      ) {
        setIsIframeOpen(false);
        setIframeUrl(null);
        setProcessing(false);
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : "Payment was not completed. Please try again.";
        setServerError(errMsg);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [clearCart, finalizeVerifiedOrder, router, toast]);

  if (items.length === 0 && !verifyingPayment) {
    return (
      <div className="container-editorial py-16 text-center">
        <h1 className="font-display text-2xl font-medium">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
          Add products to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white"
        >
          Shop Formulas
        </Link>
      </div>
    );
  }

  const onSubmit = async (address: AddressFormValues) => {
    setProcessing(true);
    setServerError(null);
    trackEvent("begin_checkout", {
      currency: "INR",
      value: totals.totalPaise / 100,
    });

    try {
      let session: ActiveOrderSession | null = null;

      // 1. Try authoritative Next.js API checkout route first
      try {
        const checkoutRes = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              quantity: i.quantity,
            })),
            couponCode: coupon?.code,
            shippingAddress: address,
          }),
        });

        if (checkoutRes.ok) {
          const checkoutData = (await checkoutRes.json()) as {
            orderId: string;
            orderNumber: string;
            payment: {
              providerOrderId: string;
              amountPaise: number;
            };
          };
          session = {
            orderId: checkoutData.orderId,
            orderNumber: checkoutData.orderNumber,
            gatewayOrderId: checkoutData.payment.providerOrderId,
            amountPaise: checkoutData.payment.amountPaise,
          };
        } else if (checkoutRes.status >= 400 && checkoutRes.status < 404) {
          const errData = (await checkoutRes.json().catch(() => ({}))) as {
            error?: string;
          };
          setServerError(errData.error || "Checkout validation failed.");
          setProcessing(false);
          return;
        }
      } catch {
        // Static export fallback below (e.g. GitHub Pages)
      }

      // 2. Fallback order creation when running on static hosting without API routes
      if (!session) {
        const rand = Math.floor(100000 + Math.random() * 900000);
        const orderId = `ord_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        const orderNumber = `HYP-${rand}`;
        const gatewayOrderId = `HYP_${Date.now()}_${Math.floor(
          1000 + Math.random() * 9000
        )}`;
        session = {
          orderId,
          orderNumber,
          gatewayOrderId,
          amountPaise: totals.totalPaise,
        };
      }

      // Persist pending order locally so returnUrl redirects & /orders can hydrate seamlessly
      const now = new Date().toISOString();
      const localPendingOrder: Order = {
        id: session.orderId,
        orderNumber: session.orderNumber,
        guestEmail: address.email,
        status: "pending_payment",
        currency: "INR",
        couponCode:
          coupon && totals.discountPaise > 0 ? coupon.code : undefined,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          sku: i.sku,
          productName: i.name,
          variantName: i.variantName,
          size: i.size,
          imageUrl: i.imageUrl,
          unitPricePaise: i.unitPricePaise,
          quantity: i.quantity,
          lineTotalPaise: i.unitPricePaise * i.quantity,
        })),
        totals: {
          subtotalPaise: totals.subtotalPaise,
          discountPaise: totals.discountPaise,
          shippingPaise: totals.shippingPaise,
          taxPaise: totals.taxPaise,
          totalPaise: session.amountPaise,
        },
        shippingAddressSnapshot: address,
        payment: {
          provider: "cashfree_proxy",
          proxyDomain: CASHFREE_PROXY_HOST,
          providerOrderId: session.gatewayOrderId,
          status: "pending",
        },
        statusHistory: [
          {
            id: `evt_${Date.now()}`,
            fromStatus: null,
            toStatus: "pending_payment",
            actor: address.email,
            source: "checkout",
            reason: `Initiated Cashfree payment via ${CASHFREE_PROXY_HOST}.`,
            timestamp: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      saveLocalOrder(localPendingOrder);
      activeSessionRef.current = session;

      // Sync order & profile to Firestore + dispatch Telegram Prepaid Initiated alert non-blockingly
      void Promise.allSettled([
        createFirestoreOrder({
          orderId: session.orderId,
          orderNumber: session.orderNumber,
          gatewayOrderId: session.gatewayOrderId,
          shippingAddress: address,
          items,
          subtotalPaise: totals.subtotalPaise,
          discountPaise: totals.discountPaise,
          shippingPaise: totals.shippingPaise,
          totalPaise: session.amountPaise,
          couponCode:
            coupon && totals.discountPaise > 0 ? coupon.code : undefined,
        }),
        logAbandonedCart({
          email: address.email,
          phone: address.phone,
          name: address.name,
          items,
          subtotalPaise: session.amountPaise,
          orderId: session.orderId,
          status: "pending",
        }),
        saveUserCheckoutProfile(address),
      ]);

      notifyPaymentInitiatedClient({
        orderNumber: session.orderNumber,
        gatewayDomain: CASHFREE_PROXY_HOST,
        customerName: address.name,
        phone: address.phone,
        email: address.email,
        address: address.addressLine1,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        items: items.map((i) => ({
          name: i.name,
          size: i.size,
          qty: i.quantity,
          lineTotalRupees: (i.unitPricePaise * i.quantity) / 100,
        })),
        subtotalRupees: totals.subtotalPaise / 100,
        discountRupees: totals.discountPaise / 100,
        shippingRupees: totals.shippingPaise / 100,
        totalRupees: session.amountPaise / 100,
      });

      const productSummary =
        items.length === 1
          ? `${items[0]!.name} (${items[0]!.size})`
          : `HYPHEN Skincare Order ${session.orderNumber} (${items.length} items)`;

      const url = buildCashfreeProxyUrl({
        orderId: session.gatewayOrderId,
        amountPaise: session.amountPaise,
        customerName: address.name,
        customerEmail: address.email,
        customerPhone: address.phone,
        productInfo: productSummary,
        embed: true,
      });

      setIframeUrl(url);
      setIsIframeOpen(true);
    } catch {
      setServerError("Network error while preparing Cashfree payment gateway.");
      setProcessing(false);
    }
  };

  return (
    <>
      {/* Pre-warm TLS/TCP handshake with the Cashfree gateway hub */}
      <link
        rel="preconnect"
        href={CASHFREE_PROXY_ORIGIN}
        crossOrigin="anonymous"
      />
      <link rel="dns-prefetch" href={CASHFREE_PROXY_ORIGIN} />

      <div className="container-editorial py-12 pb-32 lg:py-16 lg:pb-32">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-5">
          <h1 className="font-display text-[var(--text-h1)] font-medium text-[#121212]">
            Secure Checkout
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-sage)] px-3.5 py-1 text-xs font-semibold text-[#15803d]">
            <Lock className="h-3.5 w-3.5" /> 100% Prepaid Only (Cashfree UPI, Cards &amp; NetBanking)
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            id="checkout-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 lg:col-span-7"
            noValidate
          >
            <h2 className="font-display text-lg font-medium">
              Contact &amp; Shipping Address
            </h2>

            {adminTestActive && (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--color-accent-lime)] bg-[#F7FDE2] px-4 py-3 text-xs font-medium text-[#121212]">
                <Sparkles className="h-4 w-4 shrink-0 text-[var(--color-accent-cobalt)]" />
                <span>
                  Admin Live Test Mode active for <strong>{watchedEmail}</strong>{" "}
                  — Cashfree gateway will charge <strong>₹1.00</strong>.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider">
                  Full Name *
                </label>
                <input
                  {...register("name")}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register("email")}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider">
                  10-Digit Mobile *
                </label>
                <input
                  type="tel"
                  {...register("phone")}
                  placeholder="9876543210"
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.phone.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider">
                  6-Digit PIN Code *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  {...register("postalCode")}
                  placeholder="400001"
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.postalCode.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                Address Line 1 *
              </label>
              <input
                {...register("addressLine1")}
                placeholder="Flat, building, street"
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
              />
              {errors.addressLine1 && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.addressLine1.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider">
                  City *
                </label>
                <input
                  {...register("city")}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.city.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider">
                  State *
                </label>
                <input
                  {...register("state")}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {errors.state && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.state.message}
                  </p>
                )}
              </div>
            </div>

            {serverError && (
              <div className="rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-700">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={processing || verifyingPayment}
              data-testid="place-order-btn"
              className="w-full rounded-full bg-[var(--color-accent-lime)] py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)] disabled:opacity-50"
            >
              {verifyingPayment
                ? "Verifying Payment with Cashfree..."
                : processing
                ? "Opening Secure Gateway..."
                : adminTestActive
                ? `Pay ₹1.00 (Admin Test • Order Total ${formatINR(totals.totalPaise)})`
                : `Pay ${formatINR(totals.totalPaise)}`}
            </button>

            <p className="flex items-center justify-center gap-2 text-xs text-[var(--color-ink-muted)]">
              <ShieldCheck className="h-4 w-4" />
              256-bit TLS encrypted Cashfree gateway. No raw card details stored.
            </p>
          </form>

          <aside
            id="checkout-summary"
            className="h-fit rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] lg:col-span-5"
          >
            <h2 className="font-display text-base font-medium">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>
            <ul className="mt-4 divide-y divide-[var(--color-border-subtle)]">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#121212]">{item.name}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums">
                    {formatINR(item.unitPricePaise * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[var(--color-border-subtle)] pt-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatINR(totals.subtotalPaise)}
                </span>
              </div>
              {totals.discountPaise > 0 && (
                <div className="flex justify-between text-[var(--color-status-success)]">
                  <span>Discount ({coupon?.code})</span>
                  <span className="tabular-nums">
                    -{formatINR(totals.discountPaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingPaise === 0
                    ? "FREE"
                    : formatINR(totals.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[var(--color-ink-muted)]">
                <span>Included GST (18%)</span>
                <span className="tabular-nums">{formatINR(totals.taxPaise)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-3 text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatINR(totals.totalPaise)}
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Floating Bottom Sticky Checkout Capsule Bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#121212]/12 bg-[#FFFDF8]/95 px-4 py-3 shadow-[0_12px_36px_rgba(18,18,18,0.14)] backdrop-blur-md sm:rounded-full sm:px-6">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs font-semibold text-[#121212]">
                  {items.reduce((s, i) => s + i.quantity, 0)} items •{" "}
                  {totals.shippingPaise === 0
                    ? "Free Shipping"
                    : `Shipping ${formatINR(totals.shippingPaise)}`}
                </p>
                <p className="text-base font-bold tabular-nums text-[#121212]">
                  {adminTestActive ? "₹1 (Test)" : formatINR(totals.totalPaise)}{" "}
                  <span className="text-[11px] font-normal text-[var(--color-ink-muted)]">
                    (Incl. GST {formatINR(totals.taxPaise)})
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="#checkout-summary"
                className="hidden rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-2.5 text-xs font-semibold text-[#121212] hover:bg-[var(--color-bg-secondary)] sm:inline-flex"
              >
                Order Details
              </a>
              <button
                type="submit"
                form="checkout-form"
                disabled={processing || verifyingPayment}
                className="rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#121212] shadow-xs hover:bg-[var(--color-accent-lime-hover)] disabled:opacity-50"
              >
                {verifyingPayment
                  ? "Confirming..."
                  : processing
                  ? "Opening..."
                  : `Proceed to Pay ${
                      adminTestActive ? "₹1.00" : formatINR(totals.totalPaise)
                    }`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless Fullscreen Cashfree Proxy Modal ("Iframe Illusion") */}
      {isIframeOpen && iframeUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="HYPHEN Secure Cashfree Payment"
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/65 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => {
              setIsIframeOpen(false);
              setIframeUrl(null);
              setProcessing(false);
              toast(
                "Payment window closed. Complete your order whenever you're ready.",
                "info"
              );
            }}
            aria-label="Close payment modal"
            title="Close payment window"
            className="right-4 top-4 absolute z-[100000] flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white/95 text-[#121212] shadow-xl transition-transform hover:scale-105"
          >
            <X className="h-5 w-5" />
          </button>

          <iframe
            src={iframeUrl}
            title="HYPHEN Secure Payment Gateway"
            className="h-full w-full border-0 bg-transparent"
            allow="payment *; clipboard-read *; clipboard-write *"
          />
        </div>
      )}

      {/* Verifying Overlay */}
      {verifyingPayment && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="flex max-w-sm flex-col items-center rounded-3xl bg-white p-8 text-center shadow-2xl">
            <Loader2 className="h-9 w-9 animate-spin text-[var(--color-accent-cobalt)]" />
            <h2 className="mt-4 font-display text-lg font-semibold text-[#121212]">
              Verifying Payment...
            </h2>
            <p className="mt-1.5 text-xs text-[var(--color-ink-secondary)]">
              Confirming transaction securely with Cashfree. Do not close this tab.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
