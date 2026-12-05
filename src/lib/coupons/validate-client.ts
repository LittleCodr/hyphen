"use client";

import { SEED_COUPONS } from "@/data/seed-catalogue";
import { validateFirestoreCoupon } from "@/lib/firebase/firestore-sync";
import { calculateCouponDiscountPaise } from "@/lib/pricing/calculator";
import type { Coupon } from "@/types/commerce";

export interface CouponValidationOutcome {
  valid: boolean;
  coupon?: Coupon;
  discountPaise?: number;
  error?: string;
}

export async function validateCouponClientOrServer(
  rawCode: string,
  subtotalPaise: number,
  customerEmail?: string
): Promise<CouponValidationOutcome> {
  const trimmed = rawCode.trim().toUpperCase();
  if (!trimmed) {
    return { valid: false, error: "Enter a coupon code." };
  }

  // 1. Try API / Cloudflare Worker endpoint first
  try {
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: trimmed,
        subtotalPaise,
        customerEmail: customerEmail || undefined,
      }),
    });

    if (res.status !== 404 && res.status !== 405) {
      const data = (await res.json().catch(() => null)) as CouponValidationOutcome | null;
      if (data) return data;
    }
  } catch {
    // Fall back to Firestore Lite + seed coupons below
  }

  // 2. Fallback: Check Firestore Lite active coupon, then SEED_COUPONS
  const firestoreCoupon = await validateFirestoreCoupon(trimmed);
  const coupon =
    firestoreCoupon ||
    SEED_COUPONS.find((c) => c.code.toUpperCase() === trimmed) ||
    null;

  if (!coupon) {
    return { valid: false, error: `Coupon "${trimmed}" is not recognized.` };
  }

  const { discountPaise, reason } = calculateCouponDiscountPaise(
    subtotalPaise,
    coupon,
    customerEmail
  );

  if (reason) {
    return { valid: false, error: reason };
  }

  return { valid: true, coupon, discountPaise };
}
