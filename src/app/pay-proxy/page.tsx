"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import {
  PAYU_PROXY_ORIGIN,
  buildPayuProxyPageUrl,
} from "@/lib/payments/payu-proxy";

function PayProxyContent() {
  const searchParams = useSearchParams();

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

  const proxyUrl = useMemo(() => {
    if (!orderId || amountPaise < 100) return null;
    return buildPayuProxyPageUrl({
      txnid: orderId,
      orderId,
      orderNumber: orderId,
      amountPaise,
      productinfo: productInfo,
      firstname: name,
      email,
      phone,
    });
  }, [orderId, amountPaise, productInfo, name, email, phone]);

  useEffect(() => {
    if (!proxyUrl) return;
    window.location.assign(proxyUrl);
  }, [proxyUrl]);

  if (!orderId || amountPaise < 100 || !proxyUrl) {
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
        href={PAYU_PROXY_ORIGIN}
        crossOrigin="anonymous"
      />
      <link rel="dns-prefetch" href={PAYU_PROXY_ORIGIN} />

      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#121212] text-white">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#D8F151]" />
          <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-[#D8F151]" /> Connecting HYPHEN Secure PayU Gateway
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
