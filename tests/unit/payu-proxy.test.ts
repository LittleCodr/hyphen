import { describe, expect, it } from "vitest";
import {
  PAYU_DEFAULT_ACTION,
  PAYU_DIRECT_HASH_ENDPOINT,
  PAYU_DIRECT_HOST,
  PAYU_DIRECT_VERIFY_ENDPOINT,
  PAYU_HASH_ENDPOINT,
  PAYU_PROXY_HOST,
  PAYU_PROXY_ORIGIN,
  PAYU_PROXY_PATH,
  PAYU_VERIFY_ENDPOINT,
  buildPayuProxyPageUrl,
  isAdminTestEmail,
  resolvePayuAmountRupees,
} from "@/lib/payments/payu-proxy";

describe("Cross-Domain PayU Proxy Gateway (interniq.org)", () => {
  it("detects admin test emails case-insensitively and formats two-decimal INR strings", () => {
    expect(isAdminTestEmail("LittleCodr@gmail.com ")).toBe(true);
    expect(isAdminTestEmail("hurkinds@gmail.com")).toBe(true);
    expect(isAdminTestEmail("customer@example.com")).toBe(false);

    expect(resolvePayuAmountRupees(149900, "littlecodr@gmail.com")).toBe("1.00");
    expect(resolvePayuAmountRupees(149900, "customer@example.com")).toBe("1499.00");
    expect(resolvePayuAmountRupees(9900, "customer@example.com")).toBe("99.00");
  });

  it("points PayU proxy endpoints to interniq.org and constructs /payu-proxy/hyphen URL", () => {
    expect(PAYU_PROXY_ORIGIN).toBe("https://interniq.org");
    expect(PAYU_PROXY_HOST).toBe("interniq.org");
    expect(PAYU_PROXY_PATH).toBe("/payu-proxy/hyphen");
    expect(PAYU_HASH_ENDPOINT).toBe("https://interniq.org/api/payu/hash");
    expect(PAYU_VERIFY_ENDPOINT).toBe("https://interniq.org/api/payu/verify");
    expect(PAYU_DEFAULT_ACTION).toBe("https://secure.payu.in/_payment");

    const urlStr = buildPayuProxyPageUrl({
      txnid: "HYP_1700000000_1234",
      orderId: "ord_1700000000_abc",
      orderNumber: "HYP-123456",
      amountPaise: 59900,
      firstname: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "+91 9876543210",
      productinfo: "SOS Recovery Cream 30g",
    });

    const parsed = new URL(urlStr);
    expect(parsed.origin).toBe("https://interniq.org");
    expect(parsed.pathname).toBe("/payu-proxy/hyphen");
    expect(parsed.searchParams.get("txnid")).toBe("HYP_1700000000_1234");
    expect(parsed.searchParams.get("orderId")).toBe("ord_1700000000_abc");
    expect(parsed.searchParams.get("amount")).toBe("599.00");
    expect(parsed.searchParams.get("udf1")).toBe("shophyphen");
    expect(parsed.searchParams.get("udf2")).toBe("ord_1700000000_abc");
    expect(parsed.searchParams.get("udf3")).toBe("HYP-123456");
    expect(parsed.searchParams.get("udf4")).toBe("interniq");
  });

  it("exposes first-party shophyphen.in direct PayU endpoints alongside legacy proxy fallback", () => {
    expect(PAYU_DIRECT_HOST).toBe("shophyphen.in");
    expect(PAYU_DIRECT_HASH_ENDPOINT).toBe("/api/payments/payu-hash");
    expect(PAYU_DIRECT_VERIFY_ENDPOINT).toBe("/api/payments/payu-verify");
  });
});
