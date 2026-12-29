import { buildCanonicalUrl, SITE_URL } from "@/lib/seo/metadata";
import type { Collection, EditorialArticle, Product, ProductFAQ, Review } from "@/types/commerce";

const BRAND_NAME = process.env.NEXT_PUBLIC_BRAND_NAME || "HYPHEN";
const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function buildMerchantPolicySchema() {
  return {
    "@type": "MerchantReturnPolicy",
    "@id": `${SITE_URL}/#return-policy`,
    applicableCountry: "IN",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 2,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/FreeReturn",
    itemCondition: "https://schema.org/DamagedCondition",
    url: buildCanonicalUrl("/policies/shipping-policy"),
  };
}

export function buildOfferShippingDetailsSchema() {
  return {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: "0.00",
      currency: "INR",
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: "IN",
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: 1,
        maxValue: 2,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: 3,
        maxValue: 5,
        unitCode: "DAY",
      },
    },
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["OnlineStore", "Organization"],
    "@id": ORG_ID,
    name: BRAND_NAME,
    alternateName: "HYPHEN Skincare",
    url: buildCanonicalUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon-512x512.png`,
      width: 512,
      height: 512,
    },
    image: `${SITE_URL}/assets/brand/identity/og-image.jpg`,
    description:
      "Authorized HYPHEN skincare store co-founded by Kriti Sanon under Kreative Beauty Private Limited, offering science-backed 100% vegan daily skincare.",
    email: "care@shophyphen.in",
    telephone: "+91-90040-82257",
    founder: {
      "@type": "Person",
      name: "Kriti Sanon",
    },
    parentOrganization: {
      "@type": "Organization",
      name: "Kreative Beauty Private Limited",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: "+91-90040-82257",
      email: "care@shophyphen.in",
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
    },
    hasMerchantReturnPolicy: buildMerchantPolicySchema(),
    sameAs: [
      "https://www.instagram.com/letshyphen/",
      "https://www.youtube.com/@letshyphen",
    ],
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: BRAND_NAME,
    alternateName: "HYPHEN Skincare",
    url: buildCanonicalUrl("/"),
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

function buildProductVariantOffersAndReviews(
  product: Product,
  variantIdx: number,
  reviews: Review[]
) {
  const variant = product.variants[variantIdx] || product.variants[0];
  const available = Boolean(
    variant && variant.isAvailable && variant.stockOnHand - variant.stockReserved > 0
  );
  const canonicalUrl = buildCanonicalUrl(`/products/${product.slug}`);
  const images = [
    ...(product.image.url ? [`${SITE_URL}${product.image.url}`] : []),
    ...product.gallery
      .map((g) => `${SITE_URL}${g.url}`)
      .filter((u) => u !== `${SITE_URL}${product.image.url}`),
  ].slice(0, 6);

  const reviewNodes = reviews
    .filter((r) => r.status === "approved" && r.body.trim().length > 0)
    .slice(0, 12)
    .map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.authorName },
      datePublished: r.createdAt,
      reviewBody: r.body,
      name: r.title,
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
    }));

  const hasEligibleRating = product.reviewCount > 0 && product.ratingAverage > 0;

  return {
    images,
    variant,
    offer: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "INR",
      price: ((variant?.pricePaise ?? 0) / 100).toFixed(2),
      priceValidUntil: "2027-12-31",
      ...(variant?.compareAtPricePaise &&
      variant.compareAtPricePaise > variant.pricePaise
        ? {
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              priceType: "https://schema.org/StrikethroughPrice",
              price: (variant.compareAtPricePaise / 100).toFixed(2),
              priceCurrency: "INR",
            },
          }
        : {}),
      availability: available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": ORG_ID, "@type": "Organization", name: BRAND_NAME },
      shippingDetails: buildOfferShippingDetailsSchema(),
      hasMerchantReturnPolicy: buildMerchantPolicySchema(),
    },
    ...(hasEligibleRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAverage.toFixed(1),
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(reviewNodes.length > 0 ? { review: reviewNodes } : {}),
  };
}

export function buildProductGroupSchema(product: Product, reviews: Review[] = []) {
  const canonicalUrl = buildCanonicalUrl(`/products/${product.slug}`);
  const firstBuilt = buildProductVariantOffersAndReviews(product, 0, reviews);
  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    "@id": `${canonicalUrl}#product-group`,
    name: product.name,
    description: product.shortDescription || product.description,
    url: canonicalUrl,
    productGroupID: product.id,
    variesBy: ["https://schema.org/size"],
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    ...(firstBuilt.aggregateRating ? { aggregateRating: firstBuilt.aggregateRating } : {}),
    ...(firstBuilt.review ? { review: firstBuilt.review } : {}),
    hasVariant: product.variants.map((variant, idx) => {
      const built = buildProductVariantOffersAndReviews(product, idx, reviews);
      const resolvedMpn = variant.mpn || variant.sku;
      return {
        "@type": "Product",
        name: `${product.name} (${variant.size})`,
        description: product.shortDescription || product.description,
        image: built.images,
        sku: variant.sku,
        size: variant.size,
        ...(variant.gtin ? { gtin13: variant.gtin } : {}),
        ...(resolvedMpn ? { mpn: resolvedMpn } : {}),
        offers: built.offer,
      };
    }),
  };
}

export function buildProductSchema(product: Product, reviews: Review[] = []) {
  const built = buildProductVariantOffersAndReviews(product, 0, reviews);
  const defaultVariant = built.variant;
  const canonicalUrl = buildCanonicalUrl(`/products/${product.slug}`);
  const resolvedMpn = defaultVariant?.mpn || defaultVariant?.sku;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    name: product.name,
    url: canonicalUrl,
    description: product.shortDescription || product.description,
    category: product.productType,
    ...(built.images.length > 0 ? { image: built.images } : {}),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    audience: {
      "@type": "PeopleAudience",
      suggestedGender: "unisex",
      suggestedMinAge: 16,
    },
    sku: defaultVariant?.sku,
    ...(resolvedMpn ? { mpn: resolvedMpn } : {}),
    ...(defaultVariant?.gtin ? { gtin13: defaultVariant.gtin } : {}),
    offers: built.offer,
    ...(built.aggregateRating ? { aggregateRating: built.aggregateRating } : {}),
    ...(built.review ? { review: built.review } : {}),
  };

  return schema;
}

export function buildArticleSchema(article: EditorialArticle) {
  const canonicalUrl = buildCanonicalUrl(`/editorial/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    ...(article.imageUrl ? { image: [`${SITE_URL}${article.imageUrl}`] } : {}),
    datePublished: article.publishedAt,
    dateModified: article.lastReviewedAt || article.updatedAt || article.publishedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Organization",
      name: article.author,
    },
    ...(article.reviewerName
      ? {
          reviewedBy: {
            "@type": "Person",
            name: article.reviewerName,
            ...(article.reviewerCredentials
              ? { jobTitle: article.reviewerCredentials }
              : {}),
          },
        }
      : {}),
    publisher: {
      "@id": ORG_ID,
      "@type": "Organization",
      name: BRAND_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon-512x512.png`,
      },
    },
  };
}

export function buildCollectionSchema(
  collection: Collection,
  products: Product[]
) {
  const canonicalUrl = buildCanonicalUrl(`/collections/${collection.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonicalUrl}#collection`,
    name: collection.seoTitle || `HYPHEN ${collection.name}`,
    description: collection.seoDescription || collection.description,
    url: canonicalUrl,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 24).map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: buildCanonicalUrl(`/products/${p.slug}`),
        name: p.name,
      })),
    },
  };
}

export function buildAboutPageSchema() {
  const canonicalUrl = buildCanonicalUrl("/about");
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${canonicalUrl}#about`,
    name: "About HYPHEN Skincare (Co-Founded by Kriti Sanon)",
    description:
      "HYPHEN is an Indian D2C skincare brand launched in 2023 and co-founded by Kriti Sanon under Kreative Beauty Private Limited.",
    url: canonicalUrl,
    mainEntity: { "@id": ORG_ID },
    about: [
      {
        "@type": "Brand",
        name: "HYPHEN",
        alternateName: "HYPHEN Skincare",
        url: SITE_URL,
      },
      {
        "@type": "Person",
        name: "Kriti Sanon",
      },
    ],
  };
}

export function buildFaqSchema(faqs: ProductFAQ[]) {
  const clean = faqs.filter((f) => f.question.trim() && f.answer.trim());
  if (clean.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: clean.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildHowToSchema(params: {
  name: string;
  description: string;
  path: string;
  imageUrl?: string;
  steps: Array<{ name: string; text: string; url?: string }>;
}) {
  if (params.steps.length === 0) return null;
  const canonicalUrl = buildCanonicalUrl(params.path);
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${canonicalUrl}#howto`,
    name: params.name,
    description: params.description,
    ...(params.imageUrl ? { image: `${SITE_URL}${params.imageUrl}` } : {}),
    totalTime: "PT3M",
    step: params.steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.name,
      text: s.text,
      url: s.url || `${canonicalUrl}#step-${idx + 1}`,
    })),
  };
}

export function buildItemListSchema(params: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string; imageUrl?: string }>;
}) {
  const canonicalUrl = buildCanonicalUrl(params.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonicalUrl}#directory`,
    name: params.name,
    description: params.description,
    url: canonicalUrl,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: params.items.length,
      itemListElement: params.items.slice(0, 50).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: buildCanonicalUrl(item.path),
        name: item.name,
        ...(item.imageUrl ? { image: `${SITE_URL}${item.imageUrl}` } : {}),
      })),
    },
  };
}

export function buildVideoObjectSchema(params: {
  name: string;
  description: string;
  contentPath: string;
  thumbnailPath: string;
  uploadDate: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: params.name,
    description: params.description,
    thumbnailUrl: [`${SITE_URL}${params.thumbnailPath}`],
    contentUrl: `${SITE_URL}${params.contentPath}`,
    uploadDate: params.uploadDate,
    publisher: { "@id": ORG_ID },
  };
}

// Backward-compatible aliases
export const buildOrganizationJsonLd = buildOrganizationSchema;
export const buildWebsiteJsonLd = buildWebsiteSchema;
export const buildBreadcrumbJsonLd = buildBreadcrumbSchema;
export const buildProductJsonLd = buildProductSchema;
export const buildArticleJsonLd = buildArticleSchema;
