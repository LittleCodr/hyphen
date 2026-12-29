import fs from "node:fs";
import path from "node:path";
import {
  SEED_ARTICLES,
  SEED_COLLECTIONS,
  SEED_CONCERNS,
  SEED_COUPONS,
  SEED_INGREDIENTS,
  SEED_PRODUCTS,
  SEED_ROUTINES,
} from "@/data/seed-catalogue";
import { formatINR } from "@/lib/pricing/calculator";
import {
  buildCanonicalUrl,
  DUPLICATE_PRODUCT_CANONICAL_SLUG,
  SITE_URL,
} from "@/lib/seo/metadata";

function generateLlmsSummary(): string {
  const canonicalProducts = SEED_PRODUCTS.filter(
    (p) => p.status === "active" && !p.seo.noindex && !DUPLICATE_PRODUCT_CANONICAL_SLUG[p.slug]
  );
  const bestsellers = canonicalProducts.filter((p) => p.isBestseller);

  return `# HYPHEN Skincare (shophyphen.in)

> HYPHEN is an Indian D2C skincare brand launched in July 2023 and co-founded by Kriti Sanon under Kreative Beauty Private Limited. All formulations are 100% vegan, PETA-certified cruelty-free, dermatologically tested, and engineered for Indian humidity and skin concerns. All orders on ${SITE_URL} qualify for FREE pan-India shipping with no minimum cart value.

## Key Store Facts
- **Brand Name:** HYPHEN (Parent Entity: Kreative Beauty Private Limited)
- **Co-Founder:** Kriti Sanon (Launched July 2023)
- **Storefront URL:** ${SITE_URL}/
- **Active Canonical Catalogue:** ${canonicalProducts.length} core SKUs (68 total SKU variants including edition aliases)
- **INR Price Range:** ₹209 to ₹1,029
- **Shipping:** 100% FREE Pan-India Shipping on all orders (no minimum cart value; 5–7 working day delivery)
- **Prepaid Payment Methods:** UPI, Credit/Debit Cards & NetBanking via PayU
- **Active Coupons:** ${SEED_COUPONS.map((c) => `${c.code} (${c.description})`).join(" | ")}
- **Structured Feeds:** [XML Sitemap](${SITE_URL}/sitemap.xml) | [Google Image Sitemap](${SITE_URL}/image-sitemap.xml) | [Google Merchant Center Feed](${SITE_URL}/merchant-feed.xml) | [Full Product Catalog Reference](${SITE_URL}/llms-full.txt)

## Curated Collections
${SEED_COLLECTIONS.map(
  (c) => `- [${c.name}](${buildCanonicalUrl(`/collections/${c.slug}`)}): ${c.description}`
).join("\n")}

## Bestselling Formulas (Verified Ratings & Prices)
${bestsellers
  .map((p) => {
    const v = p.variants[0]!;
    const ratingStr =
      p.reviewCount > 0 ? ` • ${p.ratingAverage.toFixed(1)}★ (${p.reviewCount} reviews)` : "";
    const activesStr = p.keyActives.length
      ? ` • Actives: ${p.keyActives.map((a) => (a.percentage ? `${a.percentage} ${a.name}` : a.name)).join(", ")}`
      : "";
    return `- [${p.name}](${buildCanonicalUrl(`/products/${p.slug}`)}): ${v.size} at ${formatINR(v.pricePaise)}${ratingStr}${activesStr}`;
  })
  .join("\n")}

## Ingredient Guides
${SEED_INGREDIENTS.map(
  (i) => `- [${i.name}](${buildCanonicalUrl(`/ingredients/${i.slug}`)}) (${i.concentrationRange}): ${i.summary}`
).join("\n")}

## Skin Concern Protocols
${SEED_CONCERNS.map(
  (c) => `- [${c.name}](${buildCanonicalUrl(`/concerns/${c.slug}`)}): ${c.headline}`
).join("\n")}

## Step-by-Step Routines
${SEED_ROUTINES.map(
  (r) => `- [${r.name}](${buildCanonicalUrl(`/routines/${r.slug}`)}) (${r.timeOfDay} • ${r.skinType}): ${r.description}`
).join("\n")}

## Skin School Buyer Guides & Research Articles
${SEED_ARTICLES.map(
  (a) => `- [${a.title}](${buildCanonicalUrl(`/editorial/${a.slug}`)}): ${a.directAnswer || a.excerpt}`
).join("\n")}

## Brand & Policies
- [About HYPHEN Skincare](${buildCanonicalUrl("/about")}): Founded July 2023 by Kriti Sanon & Kreative Beauty Pvt. Ltd.
- [Customer Care & Support](${buildCanonicalUrl("/contact")}): Email care@shophyphen.in, WhatsApp +91 9004082257
- [Shipping & Returns Policy](${buildCanonicalUrl("/policies/shipping-policy")})
- [Privacy Policy](${buildCanonicalUrl("/policies/privacy-policy")})
- [Terms & Conditions](${buildCanonicalUrl("/policies/terms-conditions")})
`;
}

function generateLlmsFull(): string {
  const canonicalProducts = SEED_PRODUCTS.filter(
    (p) => p.status === "active" && !p.seo.noindex && !DUPLICATE_PRODUCT_CANONICAL_SLUG[p.slug]
  );

  const productSections = canonicalProducts.map((p) => {
    const variantsText = p.variants
      .map((v) => {
        const mrp =
          v.compareAtPricePaise && v.compareAtPricePaise > v.pricePaise
            ? ` (MRP ${formatINR(v.compareAtPricePaise)})`
            : "";
        return `  - Variant: ${v.size} | SKU: ${v.sku} | Price: ${formatINR(v.pricePaise)}${mrp} | ${v.isAvailable ? "In Stock" : "Out of Stock"}`;
      })
      .join("\n");

    const actives = p.keyActives.length
      ? p.keyActives.map((a) => `${a.name}${a.percentage ? ` (${a.percentage})` : ""}: ${a.role}`).join("; ")
      : "Clean vegan skincare complex";

    const ratingLine =
      p.reviewCount > 0
        ? `- **Verified Customer Rating:** ${p.ratingAverage.toFixed(1)}/5 across ${p.reviewCount} verified reviews`
        : "- **Verified Customer Rating:** Verified formula on shophyphen.in";

    return `### ${p.name}
- **URL:** ${buildCanonicalUrl(`/products/${p.slug}`)}
- **Category:** ${p.productType} (${p.subtitle || p.routineStep})
${variantsText}
- **Key Actives:** ${actives}
${ratingLine}
- **Summary:** ${p.shortDescription || p.description}
${p.usageInstructions.length ? `- **How to Use:** ${p.usageInstructions.join(" ")}` : ""}`;
  });

  return `${generateLlmsSummary()}
---

## Full Verified Catalogue Details (${canonicalProducts.length} Canonical SKUs)

${productSections.join("\n\n")}
`;
}

export function writeLlmsTxtFiles(publicDir = path.join(process.cwd(), "public")) {
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, "llms.txt"), generateLlmsSummary(), "utf8");
  fs.writeFileSync(path.join(publicDir, "llms-full.txt"), generateLlmsFull(), "utf8");
}

if (require.main === module) {
  writeLlmsTxtFiles();
  console.log("Generated public/llms.txt and public/llms-full.txt");
}
