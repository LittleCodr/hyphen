import { describe, expect, it } from "vitest";
import { SEED_ARTICLES, SEED_COLLECTIONS, SEED_PRODUCTS } from "@/data/seed-catalogue";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";
import {
  buildAboutPageSchema,
  buildCollectionSchema,
  buildOrganizationSchema,
  buildProductGroupSchema,
  buildProductJsonLd,
  buildWebsiteSchema,
} from "@/lib/seo/jsonld";
import { buildGoogleMerchantFeedXml, projectMerchantFeedRows } from "@/lib/seo/merchant-feed";
import { buildCollectionMetadata, buildProductMetadata } from "@/lib/seo/metadata";

describe("SEO Metadata, JSON-LD, Merchant Feed & Razorpay Adapter", () => {
  it("generates valid Product + Offer JSON-LD from verified product without fake ratings", () => {
    const product = SEED_PRODUCTS[0]!;
    const ld = buildProductJsonLd(product);
    expect(ld["@type"]).toBe("Product");
    expect(ld.name).toBe(product.name);
    const offers = ld.offers as Record<string, unknown>;
    expect(offers.priceCurrency).toBe("INR");
    expect(offers.shippingDetails).toBeDefined();
    expect(offers.hasMerchantReturnPolicy).toBeDefined();
    expect(ld.aggregateRating).toBeUndefined();

    const rated = SEED_PRODUCTS.find((p) => p.reviewCount > 0)!;
    const ratedLd = buildProductJsonLd(rated, [
      {
        id: "r1",
        productId: rated.id,
        authorName: "Ananya",
        rating: 5,
        title: "Barrier savior",
        body: "Super soothing texture.",
        verifiedPurchase: true,
        status: "approved",
        createdAt: "2026-12-01T00:00:00Z",
      },
    ]);
    expect((ratedLd.aggregateRating as Record<string, unknown>).reviewCount).toBe(
      rated.reviewCount
    );
    expect(Array.isArray(ratedLd.review)).toBe(true);
  });

  it("emits OnlineStore + Organization & WebSite SearchAction schemas consistently", () => {
    const org = buildOrganizationSchema();
    const site = buildWebsiteSchema();
    expect(org["@type"]).toEqual(["OnlineStore", "Organization"]);
    expect(org.parentOrganization.name).toBe("Kreative Beauty Private Limited");
    expect(site.publisher["@id"]).toBe(org["@id"]);
    expect(site.potentialAction.target).toContain("/search/?q=");
  });

  it("builds unique product metadata across all active catalogue items", () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const product of SEED_PRODUCTS) {
      const meta = buildProductMetadata(product);
      expect(typeof meta.title).toBe("string");
      expect(typeof meta.description).toBe("string");
      titles.add(String(meta.title));
      descriptions.add(String(meta.description));
    }
    expect(titles.size).toBe(SEED_PRODUCTS.length);
    expect(descriptions.size).toBe(SEED_PRODUCTS.length);
  });

  it("generates ProductGroup schema and Google Merchant feed matching SKU pricing & availability", () => {
    const product = SEED_PRODUCTS[0]!;
    const group = buildProductGroupSchema(product);
    expect(group["@type"]).toBe("ProductGroup");
    expect(group.hasVariant.length).toBe(product.variants.length);

    const rows = projectMerchantFeedRows(SEED_PRODUCTS);
    const xml = buildGoogleMerchantFeedXml(SEED_PRODUCTS);
    expect(rows.length).toBe(SEED_PRODUCTS.length);
    expect(xml).toContain(`<g:id>${rows[0]!.id}</g:id>`);
    expect(xml).toContain(`<g:shipping>`);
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

  it("generates CollectionPage + ItemList, AboutPage schema, and AEO comparison guides", () => {
    const sunscreens = SEED_COLLECTIONS.find((c) => c.slug === "sunscreens")!;
    expect(sunscreens).toBeDefined();
    expect(sunscreens.comparisonRows?.length).toBeGreaterThanOrEqual(5);

    const colMeta = buildCollectionMetadata(sunscreens, 6);
    expect(String(colMeta.title)).toContain("SPF");

    const matched = SEED_PRODUCTS.filter((p) =>
      sunscreens.categoryIds?.some((cid) => p.categoryIds.includes(cid))
    );
    const colLd = buildCollectionSchema(sunscreens, matched);
    expect(colLd["@type"]).toBe("CollectionPage");
    expect(colLd.mainEntity["@type"]).toBe("ItemList");
    expect(colLd.mainEntity.numberOfItems).toBe(matched.length);

    const aboutLd = buildAboutPageSchema();
    expect(aboutLd["@type"]).toBe("AboutPage");
    expect(aboutLd.about.some((e) => e.name === "Kriti Sanon")).toBe(true);

    const articleSlugs = new Set(SEED_ARTICLES.map((a) => a.slug));
    expect(articleSlugs.has("best-lightweight-sunscreen-for-oily-skin-india")).toBe(true);
    expect(articleSlugs.has("best-ceramide-barrier-repair-moisturizers-india")).toBe(true);
    expect(articleSlugs.has("best-peptide-lip-balms-india-under-400")).toBe(true);
    expect(articleSlugs.has("kriti-sanon-hyphen-skincare-guide-products-prices")).toBe(true);
  });
});
