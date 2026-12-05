import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  calculateCouponDiscountPaise,
  formatINR,
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_PAISE,
} from "@/lib/pricing/calculator";
import type { Coupon } from "@/types/commerce";

describe("Pricing & Coupon Calculator", () => {
  it("calculates free shipping above threshold", () => {
    const totals = calculateCartTotals([{ unitPricePaise: 57500, quantity: 1 }]);
    expect(totals.subtotalPaise).toBe(57500);
    expect(totals.shippingPaise).toBe(0);
    expect(totals.totalPaise).toBe(57500);
    expect(totals.amountToFreeShippingPaise).toBe(0);
  });

  it("adds standard shipping below threshold", () => {
    const totals = calculateCartTotals([{ unitPricePaise: 39900, quantity: 1 }]);
    expect(totals.shippingPaise).toBe(STANDARD_SHIPPING_PAISE);
    expect(totals.totalPaise).toBe(39900 + STANDARD_SHIPPING_PAISE);
    expect(totals.amountToFreeShippingPaise).toBe(FREE_SHIPPING_THRESHOLD_PAISE - 39900);
  });

  it("applies percentage coupon with maxDiscount cap", () => {
    const coupon: Coupon = {
      id: "c1",
      code: "GLOW10",
      description: "10% off",
      type: "percentage",
      value: 10,
      minOrderPaise: 69900,
      maxDiscountPaise: 15000,
      isActive: true,
    };
    const { discountPaise } = calculateCouponDiscountPaise(200000, coupon);
    expect(discountPaise).toBe(15000);
  });

  it("rejects coupon below minimum order", () => {
    const coupon: Coupon = {
      id: "c2",
      code: "HYPHEN100",
      description: "Flat 100",
      type: "fixed_paise",
      value: 10000,
      minOrderPaise: 99900,
      isActive: true,
    };
    const res = calculateCouponDiscountPaise(50000, coupon);
    expect(res.discountPaise).toBe(0);
    expect(res.reason).toContain("Minimum order");
  });

  it("formats INR cleanly", () => {
    expect(formatINR(57500)).toContain("575");
  });
});
