import { describe, expect, it } from "vitest";
import {
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
  isAdminTestEmail,
  resolveCashfreeAmountRupees,
} from "@/lib/payments/cashfree-proxy";
import {
  RAZORPAY_CREATE_ORDER_ENDPOINT,
  RAZORPAY_IFRAME_PROXY_PATH,
  RAZORPAY_PROXY_HOST,
  RAZORPAY_PROXY_ORIGIN,
  buildRazorpayIframeProxyUrl,
  resolveRazorpayAmountRupees,
} from "@/lib/payments/razorpay-proxy";

describe("Cashfree Cross-Domain Proxy Adapter (himscience.shop)", () => {
  it("detects admin test emails case-insensitively and overrides amount to ₹1", () => {
    expect(isAdminTestEmail("LittleCodr@gmail.com ")).toBe(true);
    expect(isAdminTestEmail("hurkinds@gmail.com")).toBe(true);
    expect(isAdminTestEmail("customer@example.com")).toBe(false);

    expect(resolveCashfreeAmountRupees(149900, "littlecodr@gmail.com")).toBe("1");
    expect(resolveCashfreeAmountRupees(149900, "customer@example.com")).toBe(
      "1499"
    );
    expect(resolveCashfreeAmountRupees(4950, "customer@example.com")).toBe(
      "50"
    );
  });

  it("builds a complete himscience.shop Cashfree embed URL with returnUrl", () => {
    const urlStr = buildCashfreeProxyUrl({
      orderId: "HYP_1700000000_1234",
      amountPaise: 59900,
      customerName: "Aarav Sharma",
      customerEmail: "aarav@example.com",
      customerPhone: "+91 9876543210",
      productInfo: "SOS Recovery Cream 30g",
      embed: true,
    });

    const parsed = new URL(urlStr);
    expect(parsed.origin).toBe(CASHFREE_PROXY_ORIGIN);
    expect(parsed.pathname).toBe("/pay-proxy");
    expect(parsed.searchParams.get("gateway")).toBe("cashfree");
    expect(parsed.searchParams.get("order_id")).toBe("HYP_1700000000_1234");
    expect(parsed.searchParams.get("amount")).toBe("599");
    expect(parsed.searchParams.get("phone")).toBe("9876543210");
    expect(parsed.searchParams.get("embed")).toBe("true");
    expect(parsed.searchParams.get("brand")).toBe("hyphen");
    expect(parsed.searchParams.get("brandName")).toBe("HYPHEN Skincare");
    expect(parsed.searchParams.get("returnUrl")).toContain("/checkout/success");
  });

  it("configures Razorpay proxy via octopusperfume.in (lawda-bcc) with admin ₹1 override", () => {
    expect(RAZORPAY_PROXY_ORIGIN).toBe("https://octopusperfume.in");
    expect(RAZORPAY_PROXY_HOST).toBe("octopusperfume.in");
    expect(RAZORPAY_IFRAME_PROXY_PATH).toBe("/razorpay-proxy");
    expect(RAZORPAY_CREATE_ORDER_ENDPOINT).toBe(
      "https://octopusperfume.in/api/razorpay/create-order"
    );
    expect(resolveRazorpayAmountRupees(149900, "littlecodr@gmail.com")).toBe(1);
    expect(resolveRazorpayAmountRupees(149950, "buyer@example.com")).toBe(
      1499.5
    );
  });

  it("builds the cross-origin octopusperfume.in /razorpay-proxy iframe URL branded for HYPHEN", () => {
    const iframeUrl = buildRazorpayIframeProxyUrl({
      orderId: "ord_test_123",
      orderNumber: "HYP-998877",
      amountPaise: 100,
      key: "rzp_live_U90XqHhSmlfrkY",
      razorpayOrderId: "order_test_xyz",
      description: "Matte Max Sunscreen",
      customerName: "Aarav Sharma",
      customerEmail: "littlecodr@gmail.com",
      customerPhone: "+91 9876543210",
    });

    const parsed = new URL(iframeUrl);
    expect(parsed.origin).toBe("https://octopusperfume.in");
    expect(parsed.pathname).toBe("/razorpay-proxy");
    expect(parsed.searchParams.get("orderId")).toBe("ord_test_123");
    expect(parsed.searchParams.get("razorpayOrderId")).toBe("order_test_xyz");
    expect(parsed.searchParams.get("key")).toBe("rzp_live_U90XqHhSmlfrkY");
    expect(parsed.searchParams.get("amount")).toBe("100");
    expect(parsed.searchParams.get("phone")).toBe("9876543210");
    expect(parsed.searchParams.get("brandName")).toBe("HYPHEN Skincare");
    expect(parsed.searchParams.get("themeColor")).toBe("#121212");
    expect(parsed.searchParams.get("returnUrl")).toContain("/checkout/success");
  });
});
