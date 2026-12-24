import { describe, expect, it } from "vitest";
import {
  CASHFREE_PROXY_HOST,
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
  isAdminTestEmail,
  resolveCashfreeAmountRupees,
} from "@/lib/payments/cashfree-proxy";

describe("Cross-Domain Cashfree Proxy Gateway (myinternships.online)", () => {
  it("detects admin test emails case-insensitively and overrides amount to ₹1", () => {
    expect(isAdminTestEmail("LittleCodr@gmail.com ")).toBe(true);
    expect(isAdminTestEmail("hurkinds@gmail.com")).toBe(true);
    expect(isAdminTestEmail("customer@example.com")).toBe(false);

    expect(resolveCashfreeAmountRupees(149900, "littlecodr@gmail.com")).toBe("1");
    expect(resolveCashfreeAmountRupees(149900, "customer@example.com")).toBe(
      "1499"
    );
    expect(resolveCashfreeAmountRupees(9900, "customer@example.com")).toBe("99");
  });

  it("points proxy origin/host to myinternships.online and constructs /cashfree-proxy URL", () => {
    expect(CASHFREE_PROXY_ORIGIN).toBe("https://myinternships.online");
    expect(CASHFREE_PROXY_HOST).toBe("myinternships.online");

    const urlStr = buildCashfreeProxyUrl({
      orderId: "HYP_1700000000_1234",
      internalOrderId: "ord_1700000000_abc",
      amountPaise: 59900,
      customerName: "Aarav Sharma",
      customerEmail: "aarav@example.com",
      customerPhone: "+91 9876543210",
      productInfo: "SOS Recovery Cream 30g",
      embed: true,
    });

    const parsed = new URL(urlStr);
    expect(parsed.origin).toBe("https://myinternships.online");
    expect(parsed.pathname).toBe("/cashfree-proxy");
    expect(parsed.searchParams.get("gateway")).toBe("cashfree");
    expect(parsed.searchParams.get("brand")).toBe("hyphen");
    expect(parsed.searchParams.get("source")).toBe("hyphen");
    expect(parsed.searchParams.get("embed")).toBe("true");
    expect(parsed.searchParams.get("amount")).toBe("599");
    expect(parsed.searchParams.get("returnUrl")).toContain("orderId=ord_1700000000_abc");
    expect(parsed.searchParams.get("returnUrl")).toContain("gatewayOrderId=HYP_1700000000_1234");
  });
});
