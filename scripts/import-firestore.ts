import fs from "node:fs";
import path from "node:path";
import { getAdminFirestore } from "../src/lib/firebase/admin";
import type { Product } from "../src/types/commerce";

interface ExtractedProduct {
  id: string;
  name: string;
  slug: string;
  brand: string;
  productType: string;
  categoryId: string;
  categoryName: string;
  collectionIds: string[];
  concernIds: string[];
  tags: string[];
  shortDescription: string;
  description: string;
  disclosedActives: string[];
  usageInstructions: string[];
  variants: Array<{
    id: string;
    productId: string;
    sku: string;
    name: string;
    size: string;
    pricePaise: number;
    compareAtPricePaise?: number;
    isAvailable: boolean;
  }>;
  sourceImages: Array<{
    localTargetPath: string;
    alt: string;
    width?: number;
    height?: number;
    position: number;
  }>;
  seo: {
    title: string;
    description: string;
    canonicalPath: string;
  };
  sourceUrl: string;
  verificationStatus: string;
  createdAt: string;
  updatedAt: string;
}

function resolveLocalAuthorizedImage(root: string, localPath: string): string {
  const full = path.join(root, "public", localPath.replace(/^\/+/, ""));
  return fs.existsSync(full) ? localPath : "";
}

async function main() {
  const root = process.cwd();
  const researchDir = path.join(root, "research");
  const raw: ExtractedProduct[] = JSON.parse(
    fs.readFileSync(path.join(researchDir, "product-data.json"), "utf8")
  );

  const products: Product[] = raw.map((p) => {
    const primaryLocal = p.sourceImages[0]
      ? resolveLocalAuthorizedImage(root, p.sourceImages[0].localTargetPath)
      : "";

    const gallery = p.sourceImages
      .map((img) => {
        const localUrl = resolveLocalAuthorizedImage(root, img.localTargetPath);
        if (!localUrl) return null;
        return {
          url: localUrl,
          alt: img.alt,
          type: "image" as const,
          width: img.width,
          height: img.height,
          sortOrder: img.position,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const isBestseller = p.collectionIds.includes("col-bestsellers");
    const isNewLaunch =
      p.collectionIds.includes("col-new-launch") || p.tags.includes("badge1_NEW");

    const catMap: Record<string, Product["routineStep"]> = {
      "cat-cleansers": "cleanse",
      "cat-serums": "treat",
      "cat-moisturizers": "moisturize",
      "cat-sunscreens": "protect",
      "cat-lip-balms": "lip-care",
      "cat-masks-toners": "tone",
      "cat-body-care": "body",
      "cat-combos": "combo",
    };

    const textForIng = `${p.name} ${p.description}`.toLowerCase();
    const ingredientIds: string[] = [];
    if (textForIng.includes("vitamin c") || textForIng.includes("vit c") || textForIng.includes("kakadu")) {
      ingredientIds.push("ing-vitc");
    }
    if (textForIng.includes("ceramide")) ingredientIds.push("ing-ceramides");
    if (textForIng.includes("tranexamic")) ingredientIds.push("ing-tranexamic");
    if (textForIng.includes("retinal")) ingredientIds.push("ing-retinal");
    if (textForIng.includes("rice")) ingredientIds.push("ing-rice");

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      subtitle: p.categoryName,
      brand: p.brand,
      productType: p.productType,
      categoryIds: [p.categoryId],
      collectionIds: p.collectionIds,
      shortDescription: p.shortDescription,
      description: p.description,
      benefits: [],
      keyActives: p.disclosedActives.map((a) => ({ name: a, role: "Disclosed on official PDP" })),
      fullIngredients: p.disclosedActives.join(", "),
      usageInstructions: p.usageInstructions,
      warnings: [],
      faqs: [],
      ingredientIds,
      skinTypeIds: [],
      concernIds: p.concernIds,
      routineStep: catMap[p.categoryId] ?? "treat",
      status: "active",
      isBestseller,
      isNewLaunch,
      badge: isNewLaunch ? "NEW" : isBestseller ? "Bestseller" : undefined,
      image: {
        url: primaryLocal,
        alt: p.sourceImages[0]?.alt || p.name,
        type: "image",
        width: p.sourceImages[0]?.width,
        height: p.sourceImages[0]?.height,
      },
      gallery,
      variants: p.variants.map((v) => ({
        id: v.id,
        productId: p.id,
        sku: v.sku,
        name: v.name,
        size: v.size,
        pricePaise: v.pricePaise,
        compareAtPricePaise: v.compareAtPricePaise,
        stockOnHand: v.isAvailable ? 50 : 0,
        stockReserved: 0,
        isAvailable: v.isAvailable,
      })),
      ratingAverage: 0,
      reviewCount: 0,
      sourceUrl: p.sourceUrl,
      verificationStatus: p.verificationStatus,
      seo: {
        title: p.seo.title,
        description: p.seo.description,
        canonicalPath: p.seo.canonicalPath,
        noindex: false,
      },
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  });

  const outFile = path.join(root, "src", "data", "verified-catalogue.generated.ts");
  const tsContent = `// AUTO-GENERATED BY scripts/import-firestore.ts from verified https://letshyphen.com/ extraction.
// Do not edit manually.
import type { Product } from "@/types/commerce";

export const VERIFIED_PRODUCTS: Product[] = ${JSON.stringify(products, null, 2)};
`;
  fs.writeFileSync(outFile, tsContent, "utf8");
  console.log(`Generated ${products.length} verified products into src/data/verified-catalogue.generated.ts`);

  const db = getAdminFirestore();
  if (db) {
    let written = 0;
    for (const prod of products) {
      await db.collection("products").doc(prod.id).set(prod, { merge: true });
      written++;
    }
    console.log(`Imported ${written} verified products into Cloud Firestore.`);
  } else {
    console.log("Firestore Admin credentials not configured; skipped remote Firestore write (local verified dataset updated).");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
