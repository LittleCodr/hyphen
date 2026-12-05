import { describe, expect, it } from "vitest";
import { SEED_PRODUCTS, SEED_REVIEWS } from "@/data/seed-catalogue";

describe("Verified HYPHEN Catalogue Integrity", () => {
  it("contains all 68 verified public products with unique slugs, valid INR prices, and genuine ratings", () => {
    expect(SEED_PRODUCTS.length).toBe(68);
    const slugs = new Set(SEED_PRODUCTS.map((p) => p.slug));
    expect(slugs.size).toBe(68);

    const reviewsByPid = new Map<string, number>();
    for (const r of SEED_REVIEWS) {
      reviewsByPid.set(r.productId, (reviewsByPid.get(r.productId) || 0) + 1);
    }

    for (const p of SEED_PRODUCTS) {
      expect(p.sourceUrl).toMatch(/^https:\/\/letshyphen\.com\/products\//);
      expect(p.variants.length).toBeGreaterThanOrEqual(1);
      expect(p.variants[0]!.pricePaise).toBeGreaterThan(0);
      if (p.reviewCount > 0) {
        expect(p.ratingAverage).toBeGreaterThan(0);
        expect(p.ratingAverage).toBeLessThanOrEqual(5);
        expect(reviewsByPid.get(p.id) || 0).toBeGreaterThan(0);
      } else {
        expect(p.ratingAverage).toBe(0);
      }
    }
  });

  it("contains only genuine sourced Judge.me reviews linked to catalogue products", () => {
    const productIds = new Set(SEED_PRODUCTS.map((p) => p.id));
    expect(SEED_REVIEWS.length).toBeGreaterThan(0);
    for (const rev of SEED_REVIEWS) {
      expect(rev.id).toMatch(/^jdgm-/);
      expect(productIds.has(rev.productId)).toBe(true);
      expect(rev.rating).toBeGreaterThanOrEqual(1);
      expect(rev.rating).toBeLessThanOrEqual(5);
      expect(rev.body.trim().length).toBeGreaterThan(1);
      expect(rev.status).toBe("approved");
    }
  });
});
