import { describe, expect, it } from "vitest";
import { normalizeCartKeys } from "@/lib/firebase/firestore-sync";
import {
  buildOrderConfirmationEmail,
  buildOrderStatusEmail,
  formatPaymentInitiatedTelegram,
  formatPaymentSuccessTelegram,
  isSyntheticFallbackEmail,
} from "@/lib/notifications/templates";

describe("Prepaid-Only Brevo Emails, Telegram Templates & Firestore Keys", () => {
  it("normalizes Firestore abandoned cart keys with 10-digit phone priority", () => {
    expect(normalizeCartKeys("+91 98765-43210", "User@Example.com")).toEqual([
      "p_9876543210",
      "e_user@example.com",
    ]);
    expect(normalizeCartKeys("", "User@Example.com")).toEqual(["e_user@example.com"]);
  });

  it("skips synthetic fallback placeholder emails to protect Brevo reputation", () => {
    expect(isSyntheticFallbackEmail("9876543210@customer.shophyphen.in")).toBe(true);
    expect(isSyntheticFallbackEmail("care@letshyphen.com")).toBe(false);
  });

  it("formats prepaid-only order confirmation & status emails without COD wording", () => {
    const conf = buildOrderConfirmationEmail({
      orderNumber: "HYP-100201",
      customerName: "Ananya",
      totalPaise: 59900,
      items: [{ name: "SOS Recovery Cream", size: "30g", quantity: 1, lineTotalPaise: 59900 }],
      shippingAddress: "Mumbai, Maharashtra 400072",
      paymentId: "CF_998877",
    });
    expect(conf.subject).toContain("HYP-100201");
    expect(conf.htmlContent).toContain("100% Paid Online");
    expect(conf.htmlContent).not.toContain("codFee");

    const shipped = buildOrderStatusEmail({
      orderNumber: "HYP-100201",
      customerName: "Ananya",
      status: "shipped",
      courierPartner: "Delhivery",
      trackingNumber: "DLV123456",
    });
    expect(shipped.subject).toContain("Delhivery");
    expect(shipped.htmlContent).toContain("DLV123456");
  });

  it("formats prepaid Telegram alerts enforcing ₹0 doorstep cash", () => {
    const initMsg = formatPaymentInitiatedTelegram({
      orderNumber: "HYP-100201",
      gatewayDomain: "himscience.shop",
      customerName: "Ananya",
      phone: "9876543210",
      email: "ananya@example.com",
      address: "Powai",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400072",
      items: [{ name: "SOS Recovery Cream", qty: 1, lineTotalRupees: 599 }],
      subtotalRupees: 599,
      discountRupees: 0,
      shippingRupees: 0,
      totalRupees: 599,
    });
    expect(initMsg).toContain("100% PREPAID (Cashfree Online)");
    expect(initMsg).not.toContain("BALANCE TO COLLECT ON DELIVERY");

    const okMsg = formatPaymentSuccessTelegram({
      orderNumber: "HYP-100201",
      paymentId: "CF_998877",
      customerName: "Ananya",
      phone: "9876543210",
      email: "ananya@example.com",
      address: "Mumbai",
      items: [{ name: "SOS Recovery Cream", qty: 1, lineTotalRupees: 599 }],
      totalRupees: 599,
      brevoDispatched: true,
    });
    expect(okMsg).toContain("COLLECT ₹0 CASH ON DELIVERY");
    expect(okMsg).toContain("Dispatched to ananya@example.com");
  });
});
