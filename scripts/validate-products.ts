import fs from "node:fs";
import path from "node:path";

interface ExtractedProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  variants: Array<{
    id: string;
    sku: string;
    size: string;
    pricePaise: number;
    compareAtPricePaise?: number;
  }>;
  sourceImages: Array<{ localTargetPath: string; alt: string }>;
  seo: { canonicalPath: string };
}

function main() {
  const root = process.cwd();
  const researchDir = path.join(root, "research");
  const products: ExtractedProduct[] = JSON.parse(
    fs.readFileSync(path.join(researchDir, "product-data.json"), "utf8")
  );

  const seenSlugs = new Set<string>();
  const seenSkus = new Set<string>();
  const flags: Array<{ slug: string; severity: "error" | "warning"; code: string; detail: string }> = [];

  for (const p of products) {
    if (seenSlugs.has(p.slug)) {
      flags.push({ slug: p.slug, severity: "error", code: "DUPLICATE_SLUG", detail: p.slug });
    }
    seenSlugs.add(p.slug);

    if (!p.description || p.description.length < 10) {
      flags.push({ slug: p.slug, severity: "warning", code: "SHORT_OR_MISSING_DESCRIPTION", detail: p.name });
    }
    if (!p.variants || p.variants.length === 0) {
      flags.push({ slug: p.slug, severity: "error", code: "MISSING_VARIANTS", detail: p.name });
    }
    for (const v of p.variants) {
      if (seenSkus.has(v.sku)) {
        flags.push({ slug: p.slug, severity: "warning", code: "DUPLICATE_SKU", detail: v.sku });
      }
      seenSkus.add(v.sku);

      if (!v.pricePaise || v.pricePaise <= 0) {
        flags.push({ slug: p.slug, severity: "error", code: "INVALID_PRICE", detail: v.sku });
      }
      if (v.compareAtPricePaise && v.compareAtPricePaise <= v.pricePaise) {
        flags.push({ slug: p.slug, severity: "error", code: "INVALID_DISCOUNT", detail: v.sku });
      }
    }

    const primaryLocal = p.sourceImages[0]?.localTargetPath;
    if (!primaryLocal || !fs.existsSync(path.join(root, "public", primaryLocal.replace(/^\/+/, "")))) {
      flags.push({
        slug: p.slug,
        severity: "warning",
        code: "AUTHORIZED_LOCAL_IMAGE_MISSING",
        detail: "Pending rights clearance / local asset download",
      });
    }
  }

  const report = {
    validatedAt: new Date().toISOString(),
    totalProducts: products.length,
    totalVariants: products.reduce((s, p) => s + p.variants.length, 0),
    errorCount: flags.filter((f) => f.severity === "error").length,
    warningCount: flags.filter((f) => f.severity === "warning").length,
    flags,
  };

  fs.writeFileSync(
    path.join(researchDir, "validation-report.json"),
    JSON.stringify(report, null, 2),
    "utf8"
  );
  console.log(
    `Validated ${report.totalProducts} products (${report.totalVariants} variants). Errors: ${report.errorCount}, Warnings: ${report.warningCount}.`
  );
}

main();
