import { describe, expect, it } from "vitest";
import { SEED_PRODUCTS, SEED_REVIEWS } from "@/data/seed-catalogue";

describe("Verified HYPHEN Catalogue Integrity", () => {
  it("contains all 68 verified public products with unique slugs and valid INR prices", () => {
    expect(SEED_PRODUCTS.length).toBe(68);
    const slugs = new Set(SEED_PRODUCTS.map((p) => p.slug));
    expect(slugs.size).toBe(68);

    for (const p of SEED_PRODUCTS) {
      expect(p.sourceUrl).toMatch(/^https:\/\/letshyphen\.com\/products\//);
      expect(p.variants.length).toBeGreaterThanOrEqual(1);
      expect(p.variants[0]!.pricePaise).toBeGreaterThan(0);
      expect(p.reviewCount).toBe(0);
    }
  });

  it("contains zero fabricated reviews", () => {
    expect(SEED_REVIEWS.length).toBe(0);
  });
});
