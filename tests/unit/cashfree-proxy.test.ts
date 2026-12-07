import { describe, expect, it } from "vitest";
import {
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
  isAdminTestEmail,
  resolveCashfreeAmountRupees,
} from "@/lib/payments/cashfree-proxy";
import {
  PAYU_HASH_ENDPOINT,
  PAYU_PROXY_HOST,
  PAYU_PROXY_ORIGIN,
  resolvePayuAmountRupees,
} from "@/lib/payments/payu-proxy";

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

  it("configures PayU proxy via octopusperfume.in (lawda-bcc) with admin ₹1.00 override", () => {
    expect(PAYU_PROXY_ORIGIN).toBe("https://octopusperfume.in");
    expect(PAYU_PROXY_HOST).toBe("octopusperfume.in");
    expect(PAYU_HASH_ENDPOINT).toBe("https://octopusperfume.in/api/payu/hash");
    expect(resolvePayuAmountRupees(149900, "littlecodr@gmail.com")).toBe("1.00");
    expect(resolvePayuAmountRupees(149950, "buyer@example.com")).toBe("1499.50");
  });
});
