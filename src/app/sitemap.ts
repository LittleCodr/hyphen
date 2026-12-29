import type { MetadataRoute } from "next";
import {
  listActiveProducts,
  listCollections,
  listConcerns,
  listIngredients,
  listPublishedArticles,
  listRoutines,
} from "@/lib/firestore/repository";
import {
  buildCanonicalUrl,
  DUPLICATE_PRODUCT_CANONICAL_SLUG,
  SITE_URL,
} from "@/lib/seo/metadata";

export const dynamic = "force-static";

const BASELINE_LASTMOD = new Date("2026-12-29T00:00:00.000Z");

const absUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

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

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/"),
      lastModified: BASELINE_LASTMOD,
      changeFrequency: "daily",
      priority: 1,
      images: [
        absUrl("/assets/brand/identity/og-image.jpg"),
        absUrl("/assets/campaigns/hero/desktop.jpg"),
        absUrl("/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"),
      ],
    },
    {
      url: buildCanonicalUrl("/about"),
      lastModified: BASELINE_LASTMOD,
      changeFrequency: "weekly",
      priority: 0.85,
      images: [
        absUrl("/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"),
        absUrl("/assets/about/27-about-the-brand.jpg"),
        absUrl("/assets/about/01-bestseller-top-banner.jpg"),
      ],
    },
    ...[
      "/shop",
      "/editorial",
      "/contact",
      "/policies/privacy-policy",
      "/policies/terms-conditions",
      "/policies/shipping-policy",
    ].map((route) => ({
      url: buildCanonicalUrl(route),
      lastModified: BASELINE_LASTMOD,
      changeFrequency: "weekly" as const,
      priority: route === "/shop" || route === "/editorial" ? 0.85 : 0.65,
    })),
  ];

  const activeProducts = products.filter(
    (p) =>
      p.status === "active" &&
      !p.seo.noindex &&
      !DUPLICATE_PRODUCT_CANONICAL_SLUG[p.slug]
  );

  return [
    ...staticRoutes,
    ...collections
      .filter((c) => c.status === "active")
      .map((c) => {
        const matchedImgs = activeProducts
          .filter(
            (p) =>
              p.collectionIds.includes(c.id) ||
              Boolean(c.categoryIds?.some((cid) => p.categoryIds.includes(cid))) ||
              Boolean(c.productSlugs?.includes(p.slug))
          )
          .slice(0, 4)
          .map((p) => p.image.url)
          .filter(Boolean);
        const imgs = Array.from(
          new Set([...(c.imageUrl ? [c.imageUrl] : []), ...matchedImgs])
        ).map(absUrl);
        return {
          url: buildCanonicalUrl(`/collections/${c.slug}`),
          lastModified: BASELINE_LASTMOD,
          changeFrequency: "weekly" as const,
          priority: 0.85,
          ...(imgs.length > 0 ? { images: imgs } : {}),
        };
      }),
    ...activeProducts.map((p) => {
      const imgs = Array.from(
        new Set([p.image.url, ...p.gallery.map((g) => g.url)].filter(Boolean))
      )
        .slice(0, 6)
        .map(absUrl);
      return {
        url: buildCanonicalUrl(`/products/${p.slug}`),
        lastModified: new Date(p.updatedAt || BASELINE_LASTMOD),
        changeFrequency: "daily" as const,
        priority: p.isBestseller ? 0.95 : 0.9,
        ...(imgs.length > 0 ? { images: imgs } : {}),
      };
    }),
    ...ingredients.map((i) => ({
      url: buildCanonicalUrl(`/ingredients/${i.slug}`),
      lastModified: new Date(i.lastReviewedAt || BASELINE_LASTMOD),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...concerns.map((c) => ({
      url: buildCanonicalUrl(`/concerns/${c.slug}`),
      lastModified: new Date(c.lastReviewedAt || BASELINE_LASTMOD),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...routines.map((r) => ({
      url: buildCanonicalUrl(`/routines/${r.slug}`),
      lastModified: BASELINE_LASTMOD,
      changeFrequency: "monthly" as const,
      priority: 0.78,
    })),
    ...articles.map((a) => ({
      url: buildCanonicalUrl(`/editorial/${a.slug}`),
      lastModified: new Date(a.lastReviewedAt || a.updatedAt || a.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.82,
      ...(a.imageUrl ? { images: [absUrl(a.imageUrl)] } : {}),
    })),
  ];
}
