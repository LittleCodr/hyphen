import type { EditorialArticle, Product } from "@/types/commerce";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shophyphen.in";
const BRAND_NAME = process.env.NEXT_PUBLIC_BRAND_NAME || "HYPHEN";

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/assets/brand/logo/wordmark.svg`,
    sameAs: [
      "https://www.instagram.com/letshyphen/",
      "https://www.youtube.com/@letshyphen",
    ],
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildProductJsonLd(product: Product) {
  const defaultVariant = product.variants[0];
  const anyAvailable = product.variants.some(
    (v) => v.isAvailable && v.stockOnHand - v.stockReserved > 0
  );

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    ...(product.image.url ? { image: [`${SITE_URL}${product.image.url}`] } : {}),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    sku: defaultVariant?.sku,
    ...(defaultVariant?.gtin ? { gtin13: defaultVariant.gtin } : {}),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: "INR",
      price: ((defaultVariant?.pricePaise ?? 0) / 100).toFixed(2),
      availability: anyAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: BRAND_NAME,
      },
    },
  };

  if (product.reviewCount > 0 && product.ratingAverage > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.ratingAverage.toFixed(1),
      reviewCount: product.reviewCount,
    };
  }

  return schema;
}

export function buildArticleJsonLd(article: EditorialArticle) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    ...(article.imageUrl ? { image: `${SITE_URL}${article.imageUrl}` } : {}),
    datePublished: article.publishedAt,
    author: {
      "@type": "Organization",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
    },
  };
}
