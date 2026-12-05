import type { MetadataRoute } from "next";
import {
  listActiveProducts,
  listCollections,
  listConcerns,
  listIngredients,
  listPublishedArticles,
  listRoutines,
} from "@/lib/firestore/repository";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shophyphen.in";

export const dynamic = "force-static";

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
  ].map(
    (route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "/" ? 1 : 0.8,
    })
  );

  return [
    ...staticRoutes,
    ...collections.map((c) => ({
      url: `${SITE_URL}/collections/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}/products/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...ingredients.map((i) => ({
      url: `${SITE_URL}/ingredients/${i.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...concerns.map((c) => ({
      url: `${SITE_URL}/concerns/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...routines.map((r) => ({
      url: `${SITE_URL}/routines/${r.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/editorial/${a.slug}`,
      lastModified: new Date(a.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
