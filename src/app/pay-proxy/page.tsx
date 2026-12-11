"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import {
  RAZORPAY_PROXY_ORIGIN,
  openBrandedRazorpayModal,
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

  useEffect(() => {
    if (!orderId || amountPaise < 100) return;
    let cancelled = false;

    async function initiate() {
      try {
        const res = await fetch("/api/payments/razorpay-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            amountPaise,
            customerName: name,
            customerEmail: email,
            customerPhone: phone,
          }),
        });
        const data = (await res.json().catch(() => null)) as {
          key?: string;
          razorpayOrderId?: string;
          amount?: number;
          currency?: string;
          error?: string;
        } | null;

        if (!res.ok || !data?.key || !data?.razorpayOrderId) {
          if (!cancelled) {
            setError(
              data?.error || "Unable to launch Razorpay proxy gateway."
            );
          }
          return;
        }

        await openBrandedRazorpayModal({
          key: data.key,
          amountPaise: Number(data.amount || amountPaise),
          currency: data.currency || "INR",
          razorpayOrderId: data.razorpayOrderId,
          orderId,
          orderNumber: orderId,
          description: productInfo,
          prefill: {
            name,
            email: email || "buyer@shophyphen.in",
            contact: phone.replace(/\D/g, "").slice(-10) || "9999999999",
          },
          onSuccess: (payload) => {
            router.push(
              `/checkout/success?orderId=${encodeURIComponent(
                orderId
              )}&gatewayOrderId=${encodeURIComponent(
                payload.razorpay_order_id
              )}&rzp_order_id=${encodeURIComponent(
                payload.razorpay_order_id
              )}&rzp_payment_id=${encodeURIComponent(
                payload.razorpay_payment_id
              )}&rzp_signature=${encodeURIComponent(
                payload.razorpay_signature
              )}&gateway=razorpay&status=success`
            );
          },
          onDismiss: () => {
            router.push("/checkout");
          },
          onError: (reason) => {
            if (!cancelled) setError(reason);
          },
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to initialize Razorpay."
          );
        }
      }
    }

    void initiate();
    return () => {
      cancelled = true;
    };
  }, [orderId, amountPaise, name, email, phone, productInfo, router]);

  if (!orderId || amountPaise < 100 || error) {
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

      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#121212] text-white">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#D8F151]" />
          <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-[#D8F151]" /> Connecting HYPHEN Secure Razorpay Gateway
          </p>
        </div>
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
