"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { trackEvent } from "@/lib/analytics/events";
import { formatINR } from "@/lib/pricing/calculator";
import { shippingAddressSchema } from "@/lib/validation/schemas";
import type { z } from "zod";

type AddressFormValues = z.infer<typeof shippingAddressSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, coupon, totals, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  const [processing, setProcessing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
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

  if (items.length === 0) {
    return (
      <div className="container-editorial py-16 text-center">
        <h1 className="font-display text-2xl font-medium">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
          Add products to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white"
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

      const checkoutData = (await checkoutRes.json()) as {
        error?: string;
        orderId: string;
        orderNumber: string;
        payment: {
          provider: string;
          providerOrderId: string;
          keyId: string;
          amountPaise: number;
        };
      };

      if (!checkoutRes.ok) {
        setServerError(checkoutData.error || "Checkout validation failed.");
        setProcessing(false);
        return;
      }

      // If live Razorpay Checkout script is configured, open Razorpay modal;
      // otherwise complete via explicit sandbox verification boundary.
      if (checkoutData.payment.provider === "razorpay_sandbox") {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: checkoutData.orderId,
            razorpayOrderId: checkoutData.payment.providerOrderId,
            razorpayPaymentId: `pay_sbx_${Date.now()}`,
            razorpaySignature: `sig_sbx_${checkoutData.orderId}`,
          }),
        });
        const verifyData = (await verifyRes.json()) as { verified?: boolean; error?: string };
        if (!verifyRes.ok || !verifyData.verified) {
          setServerError(verifyData.error || "Payment verification failed.");
          setProcessing(false);
          return;
        }
        trackEvent("purchase", {
          transaction_id: checkoutData.orderNumber,
          currency: "INR",
          value: checkoutData.payment.amountPaise / 100,
        });
        clearCart();
        toast(`Order ${checkoutData.orderNumber} confirmed!`, "success");
        router.push(`/orders/${checkoutData.orderId}`);
        return;
      }

      setServerError(
        "Live Razorpay Checkout modal requires NEXT_PUBLIC_RAZORPAY_KEY_ID in .env.local."
      );
    } catch {
      setServerError("Network error during checkout.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-5">
        <h1 className="font-display text-[var(--text-h1)] font-medium text-[#121212]">
          Secure Checkout
        </h1>
        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
          <Lock className="h-3.5 w-3.5" /> Server-Authoritative Pricing
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 lg:col-span-7"
          noValidate
        >
          <h2 className="font-display text-lg font-medium">
            Contact & Shipping Address
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                Full Name *
              </label>
              <input
                {...register("name")}
                className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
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
                className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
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
                className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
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
                className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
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
              className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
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
                className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                State *
              </label>
              <input
                {...register("state")}
                className="mt-1.5 w-full border border-[var(--color-border-strong)] px-3.5 py-2.5 text-sm"
              />
              {errors.state && (
                <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>
              )}
            </div>
          </div>

          {serverError && (
            <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-700">
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={processing}
            data-testid="place-order-btn"
            className="w-full rounded-full bg-[var(--color-accent-lime)] py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#121212] hover:bg-[var(--color-accent-lime-hover)] disabled:opacity-50"
          >
            {processing
              ? "Verifying & Creating Order..."
              : `Pay ${formatINR(totals.totalPaise)}`}
          </button>

          <p className="flex items-center justify-center gap-2 text-xs text-[var(--color-ink-muted)]">
            <ShieldCheck className="h-4 w-4" />
            Payment signature verified server-side. No raw card details stored.
          </p>
        </form>

        <aside className="h-fit rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] lg:col-span-5">
          <h2 className="font-display text-base font-medium">
            Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>
          <ul className="mt-4 divide-y divide-[var(--color-border-subtle)]">
            {items.map((item) => (
              <li key={item.variantId} className="flex justify-between py-3 text-sm">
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
              <span className="tabular-nums">{formatINR(totals.subtotalPaise)}</span>
            </div>
            {totals.discountPaise > 0 && (
              <div className="flex justify-between text-[var(--color-status-success)]">
                <span>Discount ({coupon?.code})</span>
                <span className="tabular-nums">-{formatINR(totals.discountPaise)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="tabular-nums">
                {totals.shippingPaise === 0 ? "FREE" : formatINR(totals.shippingPaise)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[var(--color-ink-muted)]">
              <span>Included GST (18%)</span>
              <span className="tabular-nums">{formatINR(totals.taxPaise)}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-3 text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatINR(totals.totalPaise)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
