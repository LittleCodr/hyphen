import type { MetadataRoute } from "next";
import {
  listActiveProducts,
  listCollections,
  listConcerns,
  listIngredients,
  listPublishedArticles,
  listRoutines,
} from "@/lib/firestore/repository";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export const dynamic = "force-static";

const BASELINE_LASTMOD = new Date("2026-12-05T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections, ingredients, concerns, routines, articles] =
    await Promise.all([
      listActiveProducts(),
      listCollections(),
      listIngredients(),
      listConcerns(),
      listRoutines(),
      listPublishedArticles(),
    ]);

  const staticRoutes = [
    "/",
    "/shop",
    "/editorial",
    "/about",
    "/contact",
    "/policies/privacy-policy",
    "/policies/terms-conditions",
    "/policies/shipping-policy",
    "/policies/refund-policy",
  ].map((route) => ({
    url: buildCanonicalUrl(route),
    lastModified: BASELINE_LASTMOD,
    changeFrequency: "weekly" as const,
    priority: route === "/" ? 1 : 0.8,
  }));

  return [
    ...staticRoutes,
    ...collections
      .filter((c) => c.status === "active")
      .map((c) => ({
        url: buildCanonicalUrl(`/collections/${c.slug}`),
        lastModified: BASELINE_LASTMOD,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      })),
    ...products
      .filter((p) => p.status === "active" && !p.seo.noindex)
      .map((p) => ({
        url: buildCanonicalUrl(`/products/${p.slug}`),
        lastModified: new Date(p.updatedAt || BASELINE_LASTMOD),
        changeFrequency: "daily" as const,
        priority: 0.9,
      })),
    ...ingredients.map((i) => ({
      url: buildCanonicalUrl(`/ingredients/${i.slug}`),
      lastModified: new Date(i.lastReviewedAt || BASELINE_LASTMOD),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...concerns.map((c) => ({
      url: buildCanonicalUrl(`/concerns/${c.slug}`),
      lastModified: new Date(c.lastReviewedAt || BASELINE_LASTMOD),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...routines.map((r) => ({
      url: buildCanonicalUrl(`/routines/${r.slug}`),
      lastModified: BASELINE_LASTMOD,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...articles.map((a) => ({
      url: buildCanonicalUrl(`/editorial/${a.slug}`),
      lastModified: new Date(a.lastReviewedAt || a.updatedAt || a.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
