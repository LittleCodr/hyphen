import { describe, expect, it } from "vitest";
import { SEED_ARTICLES, SEED_COLLECTIONS, SEED_PRODUCTS } from "@/data/seed-catalogue";
import { VARIANT_PRICE_MAP } from "@/data/variant-prices.generated";
import { formatINR } from "@/lib/pricing/calculator";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";
import {
  buildAboutPageSchema,
  buildCollectionSchema,
  buildHowToSchema,
  buildItemListSchema,
  buildOrganizationSchema,
  buildProductGroupSchema,
  buildProductJsonLd,
  buildVideoObjectSchema,
  buildWebsiteSchema,
} from "@/lib/seo/jsonld";
import { buildGoogleMerchantFeedXml, projectMerchantFeedRows } from "@/lib/seo/merchant-feed";
import {
  buildCollectionMetadata,
  buildProductMetadata,
  resolveProductCanonicalPath,
} from "@/lib/seo/metadata";
import { resolveProductFaqs } from "@/lib/seo/product-aeo";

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
    expect(articleSlugs.has("best-niacinamide-alpha-arbutin-serum-india")).toBe(true);
    expect(articleSlugs.has("best-acne-routine-salicylic-azelaic-india")).toBe(true);
    expect(articleSlugs.has("how-to-layer-skincare-serum-moisturizer-sunscreen-india")).toBe(true);
    expect(articleSlugs.has("hyphen-skincare-combos-routines-under-1000")).toBe(true);

    expect(resolveProductCanonicalPath("vip-jelly-glaze-lip-balm-1-vit-e-peptides-10g-1")).toBe(
      "/products/vip-jelly-glaze-lip-balm-1-vit-e-peptides-10g"
    );

    const howTo = buildHowToSchema({
      name: "AM Glow Routine",
      description: "Daily routine",
      path: "/routines/am-glow-essentials",
      steps: [{ name: "Step 1", text: "Cleanse" }],
    });
    expect(howTo?.["@type"]).toBe("HowTo");

    const dirSchema = buildItemListSchema({
      name: "All Products",
      description: "Catalogue",
      path: "/shop",
      items: [{ name: "Item", path: "/products/all-i-need-sunscreen-spf-50" }],
    });
    expect(dirSchema["@type"]).toBe("CollectionPage");

    const videoSchema = buildVideoObjectSchema({
      name: "HYPHEN Brand Film",
      description: "Brand film",
      contentPath: "/assets/about/02-hero-video.mp4",
      thumbnailPath: "/assets/about/01-bestseller-top-banner.jpg",
      uploadDate: "2026-12-05T00:00:00.000Z",
    });
    expect(videoSchema["@type"]).toBe("VideoObject");
  });

  it("enforces 30%-discounted SKU pricing ending in 9 or 0 across catalogue, Offer schema & Merchant feed", () => {
    expect(SEED_PRODUCTS.length).toBeGreaterThanOrEqual(68);
    for (const product of SEED_PRODUCTS) {
      for (const variant of product.variants) {
        expect(variant.pricePaise % 100).toBe(0);
        const rupees = variant.pricePaise / 100;
        const lastDigit = rupees % 10;
        expect([0, 9]).toContain(lastDigit);
        expect(variant.compareAtPricePaise).toBeDefined();
        expect(variant.compareAtPricePaise!).toBeGreaterThan(variant.pricePaise);
      }

      const first = product.variants[0]!;
      const ld = buildProductJsonLd(product);
      expect(ld.mpn).toBe(first.mpn || first.sku);
      const offer = ld.offers as Record<string, unknown>;
      expect(offer.price).toBe((first.pricePaise / 100).toFixed(2));
      expect(offer.priceValidUntil).toBe("2027-12-31");
      expect(resolveProductFaqs(product).length).toBeGreaterThanOrEqual(2);
      const shipping = offer.shippingDetails as Record<string, unknown>;
      const shippingRate = shipping.shippingRate as Record<string, unknown>;
      expect(shippingRate.value).toBe("0.00");
      expect(shippingRate.currency).toBe("INR");
      const spec = offer.priceSpecification as Record<string, unknown>;
      expect(spec["@type"]).toBe("UnitPriceSpecification");
      expect(spec.priceType).toBe("https://schema.org/StrikethroughPrice");
      expect(spec.price).toBe((first.compareAtPricePaise! / 100).toFixed(2));

      const meta = buildProductMetadata(product);
      expect(String(meta.description)).toContain(formatINR(first.pricePaise));
      expect(VARIANT_PRICE_MAP[first.id]?.[0]).toBe(first.pricePaise);
    }

    const xml = buildGoogleMerchantFeedXml(SEED_PRODUCTS);
    expect(xml).not.toContain("<g:price>49.00 INR</g:price>");
    for (const product of SEED_PRODUCTS) {
      const first = product.variants[0]!;
      expect(xml).toContain(`<g:price>${(first.compareAtPricePaise! / 100).toFixed(2)} INR</g:price>`);
      expect(xml).toContain(`<g:sale_price>${(first.pricePaise / 100).toFixed(2)} INR</g:sale_price>`);
      expect(xml).toContain(`<g:mpn>${first.mpn || first.sku}</g:mpn>`);
    }
  });
});
