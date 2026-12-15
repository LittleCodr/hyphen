import type { Metadata } from "next";
import { formatINR } from "@/lib/pricing/calculator";
import type { Collection, EditorialArticle, Product } from "@/types/commerce";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://shophyphen.in"
).replace(/\/+$/, "");

export const BRAND_NAME = "HYPHEN";
const DEFAULT_OG_IMAGE = "/assets/brand/identity/og-image.jpg";

export function normalizeCanonicalPath(path: string): string {
  const clean = path.split("?")[0]?.split("#")[0] || "/";
  if (clean === "/") return "/";
  const withLeading = clean.startsWith("/") ? clean : `/${clean}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function buildCanonicalUrl(path: string): string {
  const normalized = normalizeCanonicalPath(path);
  return `${SITE_URL}${normalized}`;
}

export function buildOpenGraphMetadata(params: {
  title: string;
  description: string;
  canonicalPath: string;
  imageUrl?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}) {
  const absImage = params.imageUrl
    ? params.imageUrl.startsWith("http")
      ? params.imageUrl
      : `${SITE_URL}${params.imageUrl.startsWith("/") ? "" : "/"}${params.imageUrl}`
    : `${SITE_URL}${DEFAULT_OG_IMAGE}`;

  const canonicalUrl = buildCanonicalUrl(params.canonicalPath);

  return {
    openGraph: {
      type: params.type || "website",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: BRAND_NAME,
      title: params.title,
      description: params.description,
      images: [{ url: absImage, alt: params.title }],
      ...(params.type === "article" && params.publishedTime
        ? {
            publishedTime: params.publishedTime,
            ...(params.modifiedTime ? { modifiedTime: params.modifiedTime } : {}),
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image" as const,
      title: params.title,
      description: params.description,
      images: [absImage],
    },
  };
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  canonicalPath: string;
  imageUrl?: string;
  indexable?: boolean;
  follow?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const canonicalUrl = buildCanonicalUrl(params.canonicalPath);
  const social = buildOpenGraphMetadata({
    title: params.title,
    description: params.description,
    canonicalPath: params.canonicalPath,
    imageUrl: params.imageUrl,
    type: params.type,
    publishedTime: params.publishedTime,
    modifiedTime: params.modifiedTime,
  });

  const indexable = params.indexable !== false;
  const follow = params.follow !== false;

  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: canonicalUrl },
    ...(!indexable || !follow ? { robots: { index: indexable, follow } } : {}),
    ...social,
  };
}

export function buildProductMetadata(product: Product): Metadata {
  const variant = product.variants[0];
  const priceText = variant ? formatINR(variant.pricePaise) : "";
  const sizeText = variant?.size || "";
  const cleanName = product.name.trim();

  let differentiatorQualifier = "";
  if (product.slug.includes("oily-skin") && !cleanName.toLowerCase().includes("oily")) {
    differentiatorQualifier = " (For Oily Skin)";
  } else if (product.slug.includes("dry-skin") && !cleanName.toLowerCase().includes("dry")) {
    differentiatorQualifier = " (For Dry Skin)";
  } else if (product.slug.includes("plumish-brown")) {
    differentiatorQualifier = " – Plumish Brown";
  } else if (variant?.sku?.endsWith("_U")) {
    differentiatorQualifier = ` (${variant.sku})`;
  }

  // Construct unique, exact product title avoiding duplicates across variants/editions
  const titledProduct = `${cleanName}${differentiatorQualifier}`;
  const title = titledProduct.toLowerCase().includes("hyphen")
    ? `${titledProduct} | Price, Ingredients & Reviews`
    : `${titledProduct} | Price, Ingredients & Reviews – HYPHEN`;

  const differentiator =
    product.shortDescription?.trim() && product.shortDescription.trim().length >= 35
      ? product.shortDescription.trim()
      : `${product.productType || "Science-backed"} formulation`;

  const activeSnippet = product.keyActives.length
    ? ` Actives: ${product.keyActives
        .slice(0, 2)
        .map((a) => a.name)
        .join(", ")}.`
    : "";

  const ratingSnippet =
    product.reviewCount > 0 && product.ratingAverage > 0
      ? ` Rated ${product.ratingAverage.toFixed(1)}★ (${product.reviewCount} reviews).`
      : "";

  const priceSizeSnippet = [sizeText, priceText].filter(Boolean).join(" at ");
  const description = `Buy HYPHEN ${titledProduct}${
    priceSizeSnippet ? ` (${priceSizeSnippet})` : ""
  }.${ratingSnippet} ${differentiator}.${activeSnippet}`.replace(/\s+/g, " ").trim();

  return buildPageMetadata({
    title,
    description: description.slice(0, 160),
    canonicalPath: `/products/${product.slug}`,
    imageUrl: product.image.url,
    indexable: !product.seo.noindex,
    follow: true,
  });
}

export function buildCollectionMetadata(
  collection: Collection,
  productCount: number
): Metadata {
  const title =
    collection.seoTitle ||
    (collection.slug === "bestsellers"
      ? `HYPHEN Bestsellers | Most Popular Skincare Products`
      : `HYPHEN ${collection.name} | Shop ${collection.name} Skincare`);

  const rawDesc =
    collection.seoDescription ||
    `${collection.description} Explore ${productCount} verified HYPHEN formulas with disclosed actives, ingredient notes, and pan-India delivery.`;
  const description = rawDesc.replace(/\s+/g, " ").trim().slice(0, 160);

  return buildPageMetadata({
    title,
    description,
    canonicalPath: `/collections/${collection.slug}`,
    imageUrl: collection.imageUrl || DEFAULT_OG_IMAGE,
  });
}

export function buildArticleMetadata(article: EditorialArticle): Metadata {
  const title = `${article.title} | HYPHEN Skin School`;
  return buildPageMetadata({
    title,
    description: article.excerpt,
    canonicalPath: `/editorial/${article.slug}`,
    imageUrl: article.imageUrl,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.lastReviewedAt || article.updatedAt || article.publishedAt,
  });
}
