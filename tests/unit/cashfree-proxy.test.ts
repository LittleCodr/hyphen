import { describe, expect, it } from "vitest";
import {
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
  isAdminTestEmail,
  resolveCashfreeAmountRupees,
} from "@/lib/payments/cashfree-proxy";
import {
  CASHFREE_API_VERSION,
  CASHFREE_DIRECT_HOST,
  resolveCashfreeApiBase,
  resolveCashfreeOrderAmountNumber,
  sanitizeCashfreeOrderId,
} from "@/lib/payments/cashfree-server";

describe("Cashfree Payment Gateway Adapter (Direct PG v3)", () => {
  it("detects admin test emails case-insensitively and overrides amount to ₹1", () => {
    expect(isAdminTestEmail("LittleCodr@gmail.com ")).toBe(true);
    expect(isAdminTestEmail("hurkinds@gmail.com")).toBe(true);
    expect(isAdminTestEmail("customer@example.com")).toBe(false);

    expect(resolveCashfreeAmountRupees(149900, "littlecodr@gmail.com")).toBe("1");
    expect(resolveCashfreeAmountRupees(149900, "customer@example.com")).toBe(
      "1499"
    );
    expect(resolveCashfreeOrderAmountNumber(149900, "littlecodr@gmail.com")).toBe(1);
    expect(resolveCashfreeOrderAmountNumber(149950, "buyer@example.com")).toBe(
      1499.5
    );
  });

  it("configures Cashfree direct PG endpoints and sanitizes order IDs", () => {
    expect(CASHFREE_API_VERSION).toBe("2025-01-01");
    expect(CASHFREE_DIRECT_HOST).toBe("api.cashfree.com");
    expect(resolveCashfreeApiBase("production")).toBe(
      "https://api.cashfree.com/pg"
    );
    expect(resolveCashfreeApiBase("sandbox")).toBe(
      "https://sandbox.cashfree.com/pg"
    );
    expect(sanitizeCashfreeOrderId("HYP#123456/test")).toBe("HYP_123456_test");
  });

  it("retains legacy Cashfree proxy helper URL compatibility", () => {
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
  });
});
