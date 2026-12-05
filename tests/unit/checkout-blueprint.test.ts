import { describe, expect, it } from "vitest";
import { sanitizeForFirestore } from "@/lib/firebase/firestore-sync";
import {
  calculateCheckoutPricing,
  calculateCouponDiscountPaise,
} from "@/lib/pricing/calculator";
import {
  cleanIndianPhone,
  isValidOptionalEmail,
  normalizeIndianState,
  synthesizeFallbackEmail,
} from "@/lib/validation/schemas";
import type { Coupon } from "@/types/commerce";

describe("Prepaid Checkout Blueprint Validation, Pricing & Sync", () => {
  it("normalizes Indian state aliases from postalpincode.in", () => {
    expect(normalizeIndianState("NCT OF DELHI")).toBe("Delhi");
    expect(normalizeIndianState("TAMIL NADU")).toBe("Tamil Nadu");
    expect(normalizeIndianState("Jammu & Kashmir")).toBe("Jammu and Kashmir");
  });

  it("cleans 10-digit mobile numbers and synthesizes fallback emails", () => {
    expect(cleanIndianPhone("+91 98765 43210")).toBe("9876543210");
    expect(synthesizeFallbackEmail("9876543210")).toBe(
      "9876543210@customer.shophyphen.in"
    );
    expect(isValidOptionalEmail("")).toBe(true);
    expect(isValidOptionalEmail("bad-email")).toBe(false);
    expect(isValidOptionalEmail("ananya@example.com")).toBe(true);
  });

  it("caps coupon discounts at 35% of subtotal and enforces locks", () => {
    const generous: Coupon = {
      id: "c-big",
      code: "MEGA50",
      description: "50% promo",
      type: "percentage",
      value: 50,
      minOrderPaise: 0,
      isActive: true,
    };
    const res = calculateCouponDiscountPaise(100000, generous);
    expect(res.discountPaise).toBe(35000);

    const locked: Coupon = {
      ...generous,
      code: "VIP",
      assignedEmail: "vip@shophyphen.in",
    };
    expect(calculateCouponDiscountPaise(100000, locked, "other@test.com").discountPaise).toBe(0);
    expect(calculateCouponDiscountPaise(100000, locked, "VIP@shophyphen.in").discountPaise).toBe(35000);

    const used: Coupon = { ...generous, used: true };
    expect(calculateCouponDiscountPaise(100000, used).reason).toContain("redeemed");
  });

  it("computes 100% prepaid checkout pricing with floor clamp", () => {
    const out = calculateCheckoutPricing({
      subtotalPaise: 15000,
      discountPaise: 0,
      shippingPaise: 0,
      prepaidDiscountPaise: 10000,
    });
    expect(out.effectivePrepaidDiscountPaise).toBe(5000);
    expect(out.totalAmountPaise).toBe(10000);
    expect(out.amountToPayPaise).toBe(10000);
    expect(out.amountRemainingPaise).toBe(0);
  });

  it("strips undefined properties cleanly for Firestore writes", () => {
    const cleaned = sanitizeForFirestore({
      name: "Ananya",
      landmark: undefined,
      nested: { a: 1, b: undefined },
    });
    expect(cleaned).toEqual({
      name: "Ananya",
      nested: { a: 1 },
    });
    expect("landmark" in cleaned).toBe(false);
  });
});
