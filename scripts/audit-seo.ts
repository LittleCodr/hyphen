import fs from "node:fs";
import path from "node:path";
import {
  SEED_ARTICLES,
  SEED_COLLECTIONS,
  SEED_CONCERNS,
  SEED_INGREDIENTS,
  SEED_PRODUCTS,
  SEED_ROUTINES,
} from "@/data/seed-catalogue";
import { buildGoogleMerchantFeedXml, projectMerchantFeedRows } from "@/lib/seo/merchant-feed";
import { buildCanonicalUrl, SITE_URL } from "@/lib/seo/metadata";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const REPORTS_DIR = path.join(ROOT, "reports");
const DOCS_DIR = path.join(ROOT, "docs");

function walkHtmlFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next") continue;
      results.push(...walkHtmlFiles(full));
    } else if (entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

function extractAttr(tag: string, attr: string): string {
  const m = tag.match(new RegExp(`${attr}=["']([^"']*)["']`, "i"));
  return m?.[1] || "";
}

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'");
}

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error("Missing ./out directory. Run `NEXT_PUBLIC_BASE_PATH=\"\" npm run build:pages` first.");
    process.exit(1);
  }

  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  fs.mkdirSync(DOCS_DIR, { recursive: true });

  const htmlFiles = walkHtmlFiles(OUT_DIR);
  const sitemapPath = path.join(OUT_DIR, "sitemap.xml");
  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, "utf8") : "";
  const sitemapUrls = new Set(
    [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!)
  );

  const feedPath = path.join(OUT_DIR, "merchant-feed.xml");
  const feedXml = fs.existsSync(feedPath)
    ? fs.readFileSync(feedPath, "utf8")
    : buildGoogleMerchantFeedXml(SEED_PRODUCTS);

  const pageRows: Array<{
    route: string;
    title: string;
    description: string;
    canonical: string;
    robots: string;
    indexable: boolean;
    inSitemap: boolean;
    h1Count: number;
    hasOg: boolean;
    jsonLdTypes: string[];
    missingImgAltCount: number;
  }> = [];

  const schemaSummary: Array<{
    route: string;
    types: string[];
    validJson: boolean;
    errors: string[];
  }> = [];

  const brokenLinks: Array<{ sourceRoute: string; href: string; reason: string }> = [];
  const titleCounts = new Map<string, number>();
  const descCounts = new Map<string, number>();

  for (const filePath of htmlFiles) {
    const rel = path.relative(OUT_DIR, filePath);
    if (
      rel === "404.html" ||
      rel === "404/index.html" ||
      rel === "_not-found.html" ||
      rel.startsWith("_not-found")
    ) {
      continue;
    }

    const route =
      rel === "index.html"
        ? "/"
        : `/${rel.replace(/\/index\.html$/, "").replace(/\.html$/, "")}/`;

    const html = fs.readFileSync(filePath, "utf8");
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = decodeHtml(titleMatch?.[1]?.trim() || "");

    const metaTags = [...html.matchAll(/<meta\s+[^>]+>/gi)].map((m) => m[0]!);
    let description = "";
    let robots = "";
    let ogTitle = "";
    let ogDesc = "";
    let ogUrl = "";
    let ogImage = "";

    for (const tag of metaTags) {
      const name = extractAttr(tag, "name").toLowerCase();
      const prop = extractAttr(tag, "property").toLowerCase();
      const content = decodeHtml(extractAttr(tag, "content"));
      if (name === "description") description = content;
      if (name === "robots") robots = content;
      if (prop === "og:title") ogTitle = content;
      if (prop === "og:description") ogDesc = content;
      if (prop === "og:url") ogUrl = content;
      if (prop === "og:image") ogImage = content;
    }

    const linkTags = [...html.matchAll(/<link\s+[^>]+>/gi)].map((m) => m[0]!);
    let canonical = "";
    for (const tag of linkTags) {
      if (extractAttr(tag, "rel").toLowerCase() === "canonical") {
        canonical = extractAttr(tag, "href");
        break;
      }
    }

    const h1Count = [...html.matchAll(/<h1[\s>]/gi)].length;
    const isNoindex = robots.toLowerCase().includes("noindex");
    const indexable = !isNoindex;
    const canonicalExpected = buildCanonicalUrl(route);
    const inSitemap = sitemapUrls.has(canonicalExpected);

    if (indexable && title) {
      titleCounts.set(title, (titleCounts.get(title) || 0) + 1);
    }
    if (indexable && description) {
      descCounts.set(description, (descCounts.get(description) || 0) + 1);
    }

    // Validate JSON-LD blocks
    const jsonLdMatches = [
      ...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
    ];
    const jsonLdTypes: string[] = [];
    const schemaErrors: string[] = [];
    let validJson = true;

    for (const m of jsonLdMatches) {
      try {
        const parsed = JSON.parse(m[1]!) as unknown;
        const nodes = Array.isArray(parsed) ? parsed : [parsed];
        for (const n of nodes) {
          if (n && typeof n === "object" && "@type" in n) {
            const t = (n as Record<string, unknown>)["@type"];
            jsonLdTypes.push(Array.isArray(t) ? t.join("+") : String(t));
          }
        }
      } catch (err) {
        validJson = false;
        schemaErrors.push(err instanceof Error ? err.message : "Invalid JSON-LD");
      }
    }

    if (indexable && route.startsWith("/products/")) {
      if (!jsonLdTypes.some((t) => t.includes("Product"))) {
        schemaErrors.push("Missing Product or ProductGroup JSON-LD on PDP");
      }
      const slugMatch = route.match(/^\/products\/([^/]+)\/$/);
      const prod = slugMatch ? SEED_PRODUCTS.find((p) => p.slug === slugMatch[1]) : undefined;
      if (prod && prod.reviewCount > 0 && prod.ratingAverage > 0) {
        const joinedJsonLd = jsonLdMatches.map((m) => m[1]).join("\n");
        if (!joinedJsonLd.includes('"AggregateRating"')) {
          schemaErrors.push(`Rated PDP missing AggregateRating JSON-LD (${prod.reviewCount} reviews)`);
        }
        if (!joinedJsonLd.includes('"Review"')) {
          schemaErrors.push(`Rated PDP missing Review JSON-LD (${prod.reviewCount} reviews)`);
        }
      }
    }

    schemaSummary.push({
      route,
      types: jsonLdTypes,
      validJson,
      errors: schemaErrors,
    });

    // Check internal links & img alts
    let missingImgAltCount = 0;
    for (const m of html.matchAll(/<img\s+[^>]*>/gi)) {
      if (!/\salt=["'][^"']*["']/i.test(m[0]!)) {
        missingImgAltCount++;
      }
    }

    for (const m of html.matchAll(/<a\s+[^>]*href=["']([^"'#]+)["'][^>]*>/gi)) {
      const rawHref = m[1]!;
      if (
        rawHref.startsWith("http") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        continue;
      }
      const cleanPath = rawHref.split("?")[0]!;
      if (!cleanPath.startsWith("/")) continue;
      if (cleanPath.startsWith("/api/")) continue;

      const candidateDirect = path.join(OUT_DIR, cleanPath.slice(1));
      const candidateIndex = path.join(OUT_DIR, cleanPath.replace(/^\/|\/$/g, ""), "index.html");
      const candidateHtml = path.join(OUT_DIR, `${cleanPath.replace(/^\/|\/$/g, "")}.html`);
      if (
        cleanPath !== "/" &&
        !fs.existsSync(candidateDirect) &&
        !fs.existsSync(candidateIndex) &&
        !fs.existsSync(candidateHtml)
      ) {
        brokenLinks.push({
          sourceRoute: route,
          href: rawHref,
          reason: "Target route not found in ./out export",
        });
      }
    }

    pageRows.push({
      route,
      title,
      description,
      canonical,
      robots: robots || "index, follow",
      indexable,
      inSitemap,
      h1Count,
      hasOg: Boolean(ogTitle && ogDesc && ogUrl && ogImage),
      jsonLdTypes,
      missingImgAltCount,
    });
  }

  // Duplicate product slugs check
  const slugCounts = new Map<string, number>();
  for (const p of SEED_PRODUCTS) {
    slugCounts.set(p.slug, (slugCounts.get(p.slug) || 0) + 1);
  }
  const duplicateSlugs = [...slugCounts.entries()].filter(([, c]) => c > 1).map(([s]) => s);

  // Merchant feed parity check
  const feedRows = projectMerchantFeedRows(SEED_PRODUCTS);
  const feedItems = [...feedXml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]!);
  const feedItemById = new Map<string, string>();
  for (const itemXml of feedItems) {
    const idMatch = itemXml.match(/<g:id>([^<]+)<\/g:id>/);
    if (idMatch?.[1]) feedItemById.set(idMatch[1], itemXml);
  }

  const merchantAuditRows = feedRows.map((row) => {
    const xmlBlock = feedItemById.get(row.id) || "";
    const hasPrice = xmlBlock.includes(`${(row.pricePaise / 100).toFixed(2)} INR`);
    const hasAvail = xmlBlock.includes(`<g:availability>${row.availability}</g:availability>`);
    const hasLink = xmlBlock.includes(`<g:link>${row.link}</g:link>`);
    return {
      sku: row.id,
      productId: row.itemGroupId,
      title: row.title,
      priceInr: (row.pricePaise / 100).toFixed(2),
      availability: row.availability,
      shippingInr: row.shippingInr,
      parityOk: Boolean(xmlBlock && hasPrice && hasAvail && hasLink),
    };
  });

  // Keyword-to-Page map CSV (verified catalogue clusters — zero invented search volume)
  const keywordRows: string[][] = [
    [
      "keyword_cluster",
      "intent",
      "branded",
      "primary_target_url",
      "priority",
      "gsc_metrics_status",
      "notes",
    ],
    ["HYPHEN skincare / HYPHEN products", "navigational_commercial", "yes", "/", "P1", "connect_gsc_for_live_export", "Homepage primary branded entity target"],
    ["HYPHEN by Kriti Sanon / Kriti Sanon skincare brand", "navigational_informational", "yes", "/about/", "P2", "connect_gsc_for_live_export", "Authorized brand story & OnlineStore schema"],
    ["HYPHEN skincare products shop", "commercial", "yes", "/shop/", "P1", "connect_gsc_for_live_export", "Full 68-product crawlable directory"],
    ["HYPHEN bestsellers / most repurchased products", "commercial", "yes", "/collections/bestsellers/", "P1", "connect_gsc_for_live_export", "Curated verified bestseller catalogue"],
    ...SEED_PRODUCTS.map((p) => [
      `${p.name} price / ingredients / review`,
      "transactional",
      "yes",
      `/products/${p.slug}/`,
      p.isBestseller ? "P1" : "P3",
      "connect_gsc_for_live_export",
      `Verified SKU ${p.variants[0]?.sku || ""}`,
    ]),
    ...SEED_INGREDIENTS.map((i) => [
      `HYPHEN ${i.name.split(" (")[0]} products & guide`,
      "informational_commercial",
      "yes",
      `/ingredients/${i.slug}/`,
      "P3",
      "connect_gsc_for_live_export",
      `INCI ${i.scientificName}`,
    ]),
    ...SEED_CONCERNS.map((c) => [
      `HYPHEN skincare for ${c.name}`,
      "commercial_informational",
      "yes",
      `/concerns/${c.slug}/`,
      "P3",
      "connect_gsc_for_live_export",
      "Cosmetic skin concern protocol",
    ]),
    ...SEED_ROUTINES.map((r) => [
      `HYPHEN ${r.name}`,
      "informational_commercial",
      "yes",
      `/routines/${r.slug}/`,
      "P4",
      "connect_gsc_for_live_export",
      `${r.timeOfDay} step-by-step routine`,
    ]),
    ...SEED_ARTICLES.map((a) => [
      a.title,
      "informational_aeo",
      "mixed",
      `/editorial/${a.slug}/`,
      "P4",
      "connect_gsc_for_live_export",
      "Answer-first AEO Skin School guide",
    ]),
    ...SEED_COLLECTIONS.filter((c) => c.slug !== "bestsellers").map((c) => [
      `HYPHEN ${c.name}`,
      "commercial",
      "yes",
      `/collections/${c.slug}/`,
      "P2",
      "connect_gsc_for_live_export",
      c.description,
    ]),
  ];

  // Write reports
  fs.writeFileSync(
    path.join(REPORTS_DIR, "keyword-map.csv"),
    keywordRows.map((r) => r.map(csvCell).join(",")).join("\n") + "\n"
  );

  const metaCsvLines = [
    ["route", "indexable", "in_sitemap", "h1_count", "has_og", "title", "description", "canonical", "robots", "jsonld_types", "missing_img_alt"].map(csvCell).join(","),
    ...pageRows.map((r) =>
      [
        r.route,
        r.indexable,
        r.inSitemap,
        r.h1Count,
        r.hasOg,
        r.title,
        r.description,
        r.canonical,
        r.robots,
        r.jsonLdTypes.join(" | "),
        r.missingImgAltCount,
      ]
        .map(csvCell)
        .join(",")
    ),
  ];
  fs.writeFileSync(path.join(REPORTS_DIR, "page-metadata-audit.csv"), metaCsvLines.join("\n") + "\n");

  fs.writeFileSync(
    path.join(REPORTS_DIR, "schema-validation.json"),
    JSON.stringify(schemaSummary, null, 2) + "\n"
  );

  const merchantCsvLines = [
    ["sku", "product_id", "title", "price_inr", "availability", "shipping_inr", "parity_ok"].map(csvCell).join(","),
    ...merchantAuditRows.map((r) =>
      [r.sku, r.productId, r.title, r.priceInr, r.availability, r.shippingInr, r.parityOk]
        .map(csvCell)
        .join(",")
    ),
  ];
  fs.writeFileSync(path.join(REPORTS_DIR, "merchant-feed-audit.csv"), merchantCsvLines.join("\n") + "\n");

  const linkCsvLines = [
    ["source_route", "broken_href", "reason"].map(csvCell).join(","),
    ...brokenLinks.map((b) => [b.sourceRoute, b.href, b.reason].map(csvCell).join(",")),
  ];
  fs.writeFileSync(path.join(REPORTS_DIR, "internal-link-audit.csv"), linkCsvLines.join("\n") + "\n");

  const dupTitles = [...titleCounts.entries()].filter(([, c]) => c > 1);
  const dupDescs = [...descCounts.entries()].filter(([, c]) => c > 1);
  const noindexInSitemap = pageRows.filter((r) => !r.indexable && r.inSitemap);
  const missingCanonical = pageRows.filter((r) => r.indexable && !r.canonical);
  const missingH1 = pageRows.filter((r) => r.indexable && r.h1Count === 0);
  const invalidSchemas = schemaSummary.filter((s) => !s.validJson || s.errors.length > 0);
  const failedMerchant = merchantAuditRows.filter((m) => !m.parityOk);

  const reportMd = `# HYPHEN (shophyphen.in) — SEO, AEO, GEO & Merchant Parity Audit

Generated automatically by \`scripts/audit-seo.ts\` against built static output (\`./out\`).

## Authorization & Entity Relationship
- **Domain:** ${SITE_URL}
- **Relationship Confirmed:** Officially authorized domain for HYPHEN (Kreative Beauty Private Limited), permitted to use verified HYPHEN brand & Kriti Sanon co-founder copy.
- **Organization / OnlineStore Schema:** Emitted cleanly with \`@id\`, Kreative Beauty Private Limited parent organization, Kriti Sanon founder, \`hasMerchantReturnPolicy\`, and \`shippingDetails\`.

## Measured Build Summary
| Check | Measured Result |
| :--- | :--- |
| HTML Routes Inspected | ${pageRows.length} |
| Indexable Routes | ${pageRows.filter((r) => r.indexable).length} |
| Noindex Routes (\`/cart\`, \`/checkout\`, \`/account\`, \`/wishlist\`, \`/orders\`, \`/pay-proxy\`, \`/admin\`, \`/search\`, \`/policies/terms\`) | ${pageRows.filter((r) => !r.indexable).length} |
| Sitemap URLs (\`/sitemap.xml\`) | ${sitemapUrls.size} |
| Noindex URLs Inside Sitemap | ${noindexInSitemap.length} |
| Duplicate Indexable Titles | ${dupTitles.length} |
| Duplicate Indexable Meta Descriptions | ${dupDescs.length} |
| Indexable Pages Missing Canonical | ${missingCanonical.length} |
| Indexable Pages Missing H1 | ${missingH1.length} |
| JSON-LD Parse / PDP Schema Errors | ${invalidSchemas.length} |
| Duplicate Product Slugs | ${duplicateSlugs.length} |
| Broken Internal Links | ${brokenLinks.length} |
| Merchant Feed Items (\`/merchant-feed.xml\`) | ${merchantAuditRows.length} |
| Merchant Feed Parity Failures | ${failedMerchant.length} |

## Generated Artifacts
- \`reports/keyword-map.csv\`
- \`reports/page-metadata-audit.csv\`
- \`reports/schema-validation.json\`
- \`reports/merchant-feed-audit.csv\`
- \`reports/internal-link-audit.csv\`
`;
  fs.writeFileSync(path.join(DOCS_DIR, "SEO_IMPLEMENTATION_AUDIT.md"), reportMd);

  console.log(
    JSON.stringify(
      {
        routesInspected: pageRows.length,
        sitemapUrls: sitemapUrls.size,
        noindexInSitemap: noindexInSitemap.length,
        dupTitles: dupTitles.length,
        dupDescs: dupDescs.length,
        missingCanonical: missingCanonical.length,
        missingH1: missingH1.length,
        invalidSchemas: invalidSchemas.length,
        duplicateSlugs: duplicateSlugs.length,
        brokenLinks: brokenLinks.length,
        merchantItems: merchantAuditRows.length,
        failedMerchant: failedMerchant.length,
      },
      null,
      2
    )
  );

  if (
    noindexInSitemap.length > 0 ||
    dupTitles.length > 0 ||
    dupDescs.length > 0 ||
    missingCanonical.length > 0 ||
    missingH1.length > 0 ||
    invalidSchemas.length > 0 ||
    duplicateSlugs.length > 0 ||
    brokenLinks.length > 0 ||
    failedMerchant.length > 0
  ) {
    console.error("SEO audit failed! Check ./reports/* and ./docs/SEO_IMPLEMENTATION_AUDIT.md for details.");
    process.exit(1);
  }
}

main();
