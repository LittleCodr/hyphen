import type { CartItem, CartTotals, Coupon } from "@/types/commerce";

export const FREE_SHIPPING_THRESHOLD_PAISE = 49900; // INR 499
export const STANDARD_SHIPPING_PAISE = 4900; // INR 49
export const GST_RATE_PERCENT = 18; // Inclusive GST for skincare in India

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export function calculateCouponDiscountPaise(
  subtotalPaise: number,
  coupon?: Coupon | null
): { discountPaise: number; reason?: string } {
  if (!coupon) return { discountPaise: 0 };
  if (!coupon.isActive) return { discountPaise: 0, reason: "Coupon is inactive." };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { discountPaise: 0, reason: "Coupon has expired." };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    return {
      discountPaise: 0,
      reason: `Minimum order of ${formatINR(coupon.minOrderPaise)} required.`,
    };
  }

  let discount =
    coupon.type === "percentage"
      ? Math.round((subtotalPaise * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscountPaise && discount > coupon.maxDiscountPaise) {
    discount = coupon.maxDiscountPaise;
  }

  return { discountPaise: Math.min(discount, subtotalPaise) };
}

export function calculateCartTotals(
  items: Pick<CartItem, "unitPricePaise" | "quantity">[],
  coupon?: Coupon | null
): CartTotals {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0
  );

  const { discountPaise } = calculateCouponDiscountPaise(subtotalPaise, coupon);
  const netMerchandisePaise = Math.max(0, subtotalPaise - discountPaise);

  const shippingPaise =
    netMerchandisePaise === 0 || netMerchandisePaise >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_PAISE;

  const totalPaise = netMerchandisePaise + shippingPaise;

  // Extract 18% inclusive GST component for invoice transparency
  const taxPaise = Math.round(
    (netMerchandisePaise * GST_RATE_PERCENT) / (100 + GST_RATE_PERCENT)
  );

  const amountToFreeShippingPaise = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PAISE - netMerchandisePaise
  );

  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    taxPaise,
    totalPaise,
    freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
    amountToFreeShippingPaise,
  };
}
