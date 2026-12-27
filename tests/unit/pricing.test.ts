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
  it("gives free shipping on orders above ₹499 as well as small orders with no minimum cart value", () => {
    expect(FREE_SHIPPING_THRESHOLD_PAISE).toBe(0);
    expect(STANDARD_SHIPPING_PAISE).toBe(0);

    const high = calculateCartTotals([{ unitPricePaise: 57500, quantity: 1 }]);
    expect(high.subtotalPaise).toBe(57500);
    expect(high.shippingPaise).toBe(0);
    expect(high.totalPaise).toBe(57500);
    expect(high.amountToFreeShippingPaise).toBe(0);

    const small = calculateCartTotals([{ unitPricePaise: 20900, quantity: 1 }]);
    expect(small.shippingPaise).toBe(0);
    expect(small.totalPaise).toBe(20900);
    expect(small.amountToFreeShippingPaise).toBe(0);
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
