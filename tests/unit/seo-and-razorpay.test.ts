import { describe, expect, it } from "vitest";
import { SEED_PRODUCTS } from "@/data/seed-catalogue";
import { buildProductJsonLd } from "@/lib/seo/jsonld";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";

describe("SEO JSON-LD & Razorpay Adapter", () => {
  it("generates valid Product + Offer JSON-LD from verified product without fake ratings", () => {
    const product = SEED_PRODUCTS[0]!;
    const ld = buildProductJsonLd(product);
    expect(ld["@type"]).toBe("Product");
    expect(ld.name).toBe(product.name);
    expect((ld.offers as Record<string, unknown>).priceCurrency).toBe("INR");
    expect(ld.aggregateRating).toBeUndefined();
  });

  it("rejects invalid sandbox signatures", () => {
    expect(
      verifyRazorpaySignature({
        razorpayOrderId: "order_sbx_123",
        razorpayPaymentId: "pay_123",
        razorpaySignature: "tampered_sig",
      })
    ).toBe(false);
  });
});
