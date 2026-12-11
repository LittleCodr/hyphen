"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, X } from "lucide-react";
import {
  RAZORPAY_PROXY_ORIGIN,
  buildRazorpayIframeProxyUrl,
} from "@/lib/payments/razorpay-proxy";

function PayProxyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const orderId =
    searchParams.get("orderId") || searchParams.get("order_id") || "";
  const rawAmount = parseFloat(searchParams.get("amount") || "0");
  const amountPaise =
    rawAmount >= 50000 ? Math.round(rawAmount) : Math.round(rawAmount * 100);
  const name =
    searchParams.get("name") || searchParams.get("firstname") || "Customer";
  const email = searchParams.get("email") || "";
  const phone = searchParams.get("phone") || "";
  const productInfo =
    searchParams.get("productinfo") || `HYPHEN Skincare Order #${orderId}`;

  const iframeUrl = useMemo(() => {
    if (!orderId || amountPaise < 100) return null;
    return buildRazorpayIframeProxyUrl({
      orderId,
      orderNumber: orderId,
      amountPaise,
      description: productInfo,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
    });
  }, [orderId, amountPaise, productInfo, name, email, phone]);

  useEffect(() => {
    if (!iframeUrl) return;

    const handleProxyMessage = (event: MessageEvent) => {
      if (event.origin !== RAZORPAY_PROXY_ORIGIN) return;
      const data = event.data as {
        type?: string;
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
        reason?: string;
      } | null;

      if (!data || typeof data !== "object" || !data.type) return;

      if (data.type === "RAZORPAY_SUCCESS" && data.razorpay_payment_id) {
        router.push(
          `/checkout/success?orderId=${encodeURIComponent(
            orderId
          )}&gatewayOrderId=${encodeURIComponent(
            data.razorpay_order_id || ""
          )}&rzp_order_id=${encodeURIComponent(
            data.razorpay_order_id || ""
          )}&rzp_payment_id=${encodeURIComponent(
            data.razorpay_payment_id
          )}&rzp_signature=${encodeURIComponent(
            data.razorpay_signature || ""
          )}&gateway=razorpay&status=success`
        );
        return;
      }

      if (data.type === "RAZORPAY_DISMISSED") {
        router.push("/checkout");
        return;
      }

      if (data.type === "RAZORPAY_FAILED" || data.type === "RAZORPAY_ERROR") {
        setError(data.reason || "Payment could not be completed.");
      }
    };

    window.addEventListener("message", handleProxyMessage);
    return () => window.removeEventListener("message", handleProxyMessage);
  }, [iframeUrl, orderId, router]);

  if (!orderId || amountPaise < 100 || error || !iframeUrl) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-xl font-semibold text-[#121212]">
            {error ? "Payment Initialization Error" : "Invalid Payment Link"}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            {error ||
              "Missing order reference or payable amount. Return to checkout to generate a fresh session."}
          </p>
          <Link
            href="/checkout"
            className="mt-6 inline-block rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#121212]"
          >
            Go to Checkout
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <link
        rel="preconnect"
        href={RAZORPAY_PROXY_ORIGIN}
        crossOrigin="anonymous"
      />
      <link rel="dns-prefetch" href={RAZORPAY_PROXY_ORIGIN} />

      <div className="fixed inset-0 z-[99999] bg-[#121212]">
        <button
          type="button"
          aria-label="Cancel payment and return to checkout"
          onClick={() => router.push("/checkout")}
          className="fixed right-4 top-4 z-[100000] flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#121212]/90 text-white shadow-lg transition hover:bg-black"
        >
          <X className="h-5 w-5" />
        </button>
        <iframe
          src={iframeUrl}
          title="HYPHEN Skincare Secure Razorpay Payment"
          allow="payment *; clipboard-read *; clipboard-write *; otp-credentials *"
          className="h-full w-full border-0 bg-transparent"
        />
      </div>
    </>
  );
}

export default function PayProxyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFFDF8]">
          <Loader2 className="h-8 w-8 animate-spin text-[#121212]" />
        </div>
      }
    >
      <PayProxyContent />
    </Suspense>
  );
}
