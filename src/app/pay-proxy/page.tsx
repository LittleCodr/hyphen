"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import {
  openCashfreeCheckoutModal,
  type CashfreeMode,
} from "@/lib/payments/cashfree-sdk";
import { assetPath } from "@/lib/utils/paths";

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

  useEffect(() => {
    if (!orderId || amountPaise < 100) return;
    let cancelled = false;

    async function launchDirectCashfree() {
      try {
        const origin = window.location.origin;
        const returnUrl = `${origin}${assetPath(
          "/checkout/success"
        )}?orderId=${encodeURIComponent(
          orderId
        )}&gatewayOrderId=${encodeURIComponent(orderId)}&gateway=cashfree`;

        const res = await fetch("/api/payments/cashfree-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            orderNumber: orderId,
            gatewayOrderId: orderId,
            amountPaise,
            customerName: name,
            customerEmail: email,
            customerPhone: phone.replace(/\D/g, "").slice(-10) || "9999999999",
            returnUrl,
          }),
        });

        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          paymentSessionId?: string;
          gatewayOrderId?: string;
          cfOrderId?: string;
          mode?: CashfreeMode;
          error?: string;
        } | null;

        if (!res.ok || !data?.ok || !data.paymentSessionId) {
          if (!cancelled) {
            setError(data?.error || "Unable to create Cashfree payment session.");
          }
          return;
        }

        const sdkRes = await openCashfreeCheckoutModal({
          paymentSessionId: data.paymentSessionId,
          mode: data.mode === "sandbox" ? "sandbox" : "production",
        });

        if (cancelled) return;

        if (sdkRes.paymentDetails) {
          router.push(
            `/checkout/success?orderId=${encodeURIComponent(
              orderId
            )}&gatewayOrderId=${encodeURIComponent(
              data.gatewayOrderId || orderId
            )}&gateway=cashfree&status=success`
          );
          return;
        }

        if (sdkRes.error) {
          setError(sdkRes.error.message || "Cashfree payment cancelled.");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to initialize Cashfree."
          );
        }
      }
    }

    void launchDirectCashfree();
    return () => {
      cancelled = true;
    };
  }, [orderId, amountPaise, name, email, phone, router]);

  if (!orderId || amountPaise < 100 || error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-xl font-semibold text-[#121212]">
            {error ? "Payment Error" : "Invalid Payment Link"}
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
        href="https://sdk.cashfree.com"
        crossOrigin="anonymous"
      />
      <link rel="dns-prefetch" href="https://sdk.cashfree.com" />

      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#121212] text-white">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#D8F151]" />
          <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-[#D8F151]" /> Connecting HYPHEN Cashfree Payment Gateway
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
