"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import {
  CASHFREE_PROXY_HOST,
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
} from "@/lib/payments/cashfree-proxy";

function PayProxyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [proxyUrl, setProxyUrl] = useState<string>("");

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
    setProxyUrl(
      buildCashfreeProxyUrl({
        orderId,
        amountPaise,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        productInfo,
        embed: true,
      })
    );
  }, [orderId, amountPaise, name, email, phone, productInfo]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes(CASHFREE_PROXY_HOST)) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== "object") return;
      const msgType = typeof data.type === "string" ? data.type : "";

      if (
        msgType === "CASHFREE_SUCCESS" ||
        msgType === "SEAMLESS_PAYMENT_SUCCESS" ||
        msgType === "RAZORPAY_SUCCESS"
      ) {
        const targetId =
          (typeof data.orderId === "string" && data.orderId) || orderId;
        router.push(
          `/checkout/success?orderId=${encodeURIComponent(
            targetId
          )}&gatewayOrderId=${encodeURIComponent(
            targetId
          )}&gateway=cashfree&status=success`
        );
      } else if (
        msgType === "CASHFREE_DISMISSED" ||
        msgType === "SEAMLESS_PAYMENT_DISMISSED" ||
        msgType === "CASHFREE_ERROR" ||
        msgType === "SEAMLESS_PAYMENT_ERROR"
      ) {
        router.push("/checkout");
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [orderId, router]);

  if (!orderId || amountPaise < 100) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-xl font-semibold text-[#121212]">
            Invalid Payment Link
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Missing order reference or payable amount. Return to checkout to generate a fresh session.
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
        href={CASHFREE_PROXY_ORIGIN}
        crossOrigin="anonymous"
      />
      <link rel="dns-prefetch" href={CASHFREE_PROXY_ORIGIN} />

      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#FFFDF8]">
        <div className="pointer-events-none flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--color-accent-cobalt)]" />
          <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[#121212]">
            <Lock className="h-3.5 w-3.5" /> Connecting HYPHEN Secure Cashfree Gateway
          </p>
        </div>
        {proxyUrl && (
          <iframe
            src={proxyUrl}
            title="HYPHEN Secure Payment Gateway"
            className="inset-0 absolute h-full w-full border-0 bg-transparent"
            allow="payment *; clipboard-read *; clipboard-write *"
          />
        )}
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
