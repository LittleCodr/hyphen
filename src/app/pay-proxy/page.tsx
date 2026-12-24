"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import {
  CASHFREE_PROXY_HOST,
  buildCashfreeProxyUrl,
} from "@/lib/payments/cashfree-proxy";

function PayProxyContent() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const orderId =
    searchParams.get("orderId") || searchParams.get("order_id") || "";
  const explicitPaise = parseFloat(searchParams.get("amountPaise") || "0");
  const rawAmount = parseFloat(searchParams.get("amount") || "0");
  const amountPaise =
    explicitPaise >= 100
      ? Math.round(explicitPaise)
      : rawAmount >= 50000
      ? Math.round(rawAmount)
      : Math.round(rawAmount * 100);
  const name =
    searchParams.get("name") || searchParams.get("firstname") || "Customer";
  const email = searchParams.get("email") || "";
  const phone = searchParams.get("phone") || "";
  const productinfo = searchParams.get("productinfo") || "";

  useEffect(() => {
    if (!orderId || amountPaise < 100) {
      setError("Missing order reference or payable amount.");
      return;
    }

    const proxyUrl = buildCashfreeProxyUrl({
      orderId,
      amountPaise,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      productInfo: productinfo || `HYPHEN Skincare Order #${orderId}`,
      embed: false,
    });
    window.location.replace(proxyUrl);
  }, [orderId, amountPaise, name, email, phone, productinfo]);

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-xl font-semibold text-[#121212]">
            Invalid Payment Link
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            {error}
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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#121212] text-white">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D8F151]" />
        <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white">
          <Lock className="h-3.5 w-3.5 text-[#D8F151]" /> Redirecting to{" "}
          {CASHFREE_PROXY_HOST} Cashfree Gateway...
        </p>
      </div>
    </div>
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
