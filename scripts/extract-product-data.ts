import fs from "node:fs";
import path from "node:path";

interface ShopifyVariant {
  id: number;
  title: string;
  sku: string;
  price: string;
  compare_at_price: string | null;
  available: boolean;
  grams: number;
  featured_image?: { src: string } | null;
}

interface ShopifyImage {
  id: number;
  position: number;
  src: string;
  width: number;
  height: number;
  alt?: string | null;
}

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string;
  vendor: string;
  product_type: string;
  tags: string[];
  variants: ShopifyVariant[];
  images: ShopifyImage[];
  created_at: string;
  updated_at: string;
  published_at: string;
}

const KEY_COLLECTIONS = [
  { slug: "gpay1", id: "col-bestsellers", name: "Bestsellers" },
  { slug: "new-launch", id: "col-new-launch", name: "New Launch" },
  { slug: "face-serum", id: "cat-face-serum", name: "Face Serum" },
  { slug: "sunscreen", id: "cat-sunscreen", name: "Sunscreen" },
  { slug: "face-moisturizer", id: "cat-face-moisturizer", name: "Face Moisturizer" },
  { slug: "face-cleanser", id: "cat-face-cleanser", name: "Face Cleanser" },
  { slug: "lip-balm", id: "cat-lip-balm", name: "Lip Balm" },
  { slug: "face-mask-1", id: "cat-face-mask", name: "Face Mask" },
  { slug: "body-care", id: "cat-body-care", name: "Body Care" },
  { slug: "dewy-prep", id: "cat-dewy-prep", name: "Dewy Prep" },
  { slug: "dark-spots-pigmentation", id: "con-dark-spots", name: "Dark Spots & Pigmentation" },
  { slug: "dry-to-very-dry-skin", id: "con-dry-skin", name: "Dry to Very Dry Skin" },
  { slug: "oily-acne-prone-skin", id: "con-oily-acne", name: "Oily & Acne Prone Skin" },
  { slug: "aging-skin-support", id: "con-aging", name: "Aging & Skin Support" },
  { slug: "sensitive-skin", id: "con-sensitive", name: "Sensitive Skin" },
  { slug: "pigmentation-range", id: "col-glow-range", name: "Glow Range" },
  { slug: "hydrating-range", id: "col-hydrating-range", name: "Hydration Essentials" },
];

function decodeHtmlEntities(input: string): string {
  let out = input;
  for (let i = 0; i < 3; i++) {
    const next = out
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;|&rsquo;|&lsquo;/gi, "’")
      .replace(/&ndash;/gi, "–")
      .replace(/&mdash;/gi, "—")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
    if (next === out) break;
    out = next;
  }
  return out;
}

function stripHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function getExtFromUrl(url: string): string {
  const clean = url.split("?")[0] ?? "";
  const ext = path.extname(clean).toLowerCase();
  if ([".webp", ".jpg", ".jpeg", ".png", ".svg"].includes(ext)) return ext;
  return ".jpg";
}

function parsePackSize(title: string, handle: string): string {
  const m =
    title.match(/(\d+(?:\.\d+)?\s*(?:ml|g|gm|pads|pack))/i) ||
    handle.match(/(\d+(?:\.\d+)?(?:ml|g|gm))/i);
  return m ? m[1]!.replace(/gm$/i, "g").trim() : "Standard Pack";
}

function inferCategory(product: ShopifyProduct, colMap: Map<string, string[]>): {
  categoryId: string;
  categoryName: string;
} {
  const cols = colMap.get(product.handle) ?? [];
  const pt = product.product_type.toLowerCase();
  const title = product.title.toLowerCase();

  if (pt.includes("sunscreen") || title.includes("sunscreen") || title.includes("spf") || cols.includes("cat-sunscreen")) {
    return { categoryId: "cat-sunscreens", categoryName: "Sunscreens" };
  }
  if (pt.includes("lip") || title.includes("lip balm") || cols.includes("cat-lip-balm")) {
    return { categoryId: "cat-lip-balms", categoryName: "Lip Care" };
  }
  if (pt.includes("cleanser") || title.includes("cleanser") || cols.includes("cat-face-cleanser")) {
    return { categoryId: "cat-cleansers", categoryName: "Cleansers" };
  }
  if (pt.includes("moisturizer") || title.includes("moisturizer") || title.includes("cream") || cols.includes("cat-face-moisturizer")) {
    return { categoryId: "cat-moisturizers", categoryName: "Moisturizers" };
  }
  if (pt.includes("mask") || title.includes("mask") || title.includes("toner") || title.includes("mist") || cols.includes("cat-face-mask")) {
    return { categoryId: "cat-masks-toners", categoryName: "Masks, Toners & Mists" };
  }
  if (pt.includes("combo") || title.includes("kit") || title.includes("duo") || title.includes("trio") || title.includes("bundle") || title.includes("routine")) {
    return { categoryId: "cat-combos", categoryName: "Routines & Combos" };
  }
  if (title.includes("body") || cols.includes("cat-body-care")) {
    return { categoryId: "cat-body-care", categoryName: "Body Care" };
  }
  if (pt.includes("serum") || title.includes("serum") || cols.includes("cat-face-serum")) {
    return { categoryId: "cat-serums", categoryName: "Face Serums" };
  }
  return { categoryId: "cat-accessories", categoryName: "Merch & Accessories" };
}

async function fetchCollectionMembership(): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  for (const col of KEY_COLLECTIONS) {
    try {
      const res = await fetch(
        `https://letshyphen.com/collections/${col.slug}/products.json?limit=250`,
        { headers: { "User-Agent": "HYPHEN-Catalog-Research-Audit/1.0" } }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as { products?: Array<{ handle: string }> };
      for (const p of data.products ?? []) {
        const list = map.get(p.handle) ?? [];
        list.push(col.id);
        map.set(p.handle, list);
      }
    } catch {
      // ignore
    }
  }
  return map;
}

async function fetchPdpDetails(handle: string, bodyText: string) {
  const url = `https://letshyphen.com/products/${handle}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "HYPHEN-Catalog-Research-Audit/1.0" },
    });
    if (!res.ok) {
      return {
        canonicalUrl: url,
        metaTitle: "",
        metaDescription: "",
        extractedIngredients: [] as string[],
        extractedHowToUse: [] as string[],
        extractedBenefits: [] as string[],
        whatItIs: "",
      };
    }
    const html = await res.text();
    const canonicalUrl =
      html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1] ?? url;
    const metaTitle = decodeHtmlEntities(
      html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() ?? ""
    );
    const metaDescription = decodeHtmlEntities(
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? ""
    );

    // Strictly isolate the main product detail area BEFORE cross-sell carousels
    const mainOnly = (html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html).split(
      /You may also like|Recently viewed|Frequently Bought Together/i
    )[0] ?? "";
    const mainText = stripHtml(mainOnly);

    const extractedHowToUse: string[] = [];
    const howIdx = mainText.search(/HOW TO USE:/i);
    if (howIdx >= 0) {
      const slice = mainText.slice(howIdx, howIdx + 650);
      const steps = [...slice.matchAll(/Step\s*\d+:\s*([^.!?]+[.!?])/gi)].map((m) =>
        m[0].trim()
      );
      extractedHowToUse.push(...steps.slice(0, 5));
    }

    // Extract clean active percentages ONLY from the product's own body/ingredients block (exclude OFF/Rs/Discount)
    const ingSliceStart = mainText.search(/What it is\?|Ingredients/i);
    const ingSlice =
      ingSliceStart >= 0
        ? mainText.slice(ingSliceStart, ingSliceStart + 1400)
        : bodyText;

    const extractedIngredients = [
      ...new Set(
        [
          ...`${bodyText} ${ingSlice}`.matchAll(
            /\b\d+(?:\.\d+)?%\s+(?!OFF\b|discount\b)[A-Z][a-zA-Z0-9\s+\-\[\]()]{2,36}/g
          ),
        ]
          .map((m) => m[0].trim())
          .filter((s) => !/\bRs\.?\b|\bOFF\b|\bml\b/i.test(s))
      ),
    ].slice(0, 6);

    // Extract clean "What it is?" copy if present
    let whatItIs = "";
    const tabMatch = mainOnly.match(
      /id=["']accordion-1-tab-1["'][^>]*>([\s\S]*?)<\/div>/i
    );
    if (tabMatch?.[1]) {
      whatItIs = stripHtml(tabMatch[1]).replace(/Read more|Read less/gi, "").trim();
    }

    return {
      canonicalUrl,
      metaTitle,
      metaDescription,
      extractedIngredients,
      extractedHowToUse,
      extractedBenefits: [],
      whatItIs,
    };
  } catch {
    return {
      canonicalUrl: url,
      metaTitle: "",
      metaDescription: "",
      extractedIngredients: [] as string[],
      extractedHowToUse: [] as string[],
      extractedBenefits: [] as string[],
      whatItIs: "",
    };
  }
}

async function main() {
  const researchDir = path.join(process.cwd(), "research");
  const rawProducts: ShopifyProduct[] = JSON.parse(
    fs.readFileSync(path.join(researchDir, "raw-products-p1.json"), "utf8")
  ).products;

  console.log(`Extracting ${rawProducts.length} real products from letshyphen.com...`);
  const colMembership = await fetchCollectionMembership();

  const pdpMap = new Map<string, Awaited<ReturnType<typeof fetchPdpDetails>>>();
  for (let i = 0; i < rawProducts.length; i += 8) {
    const batch = rawProducts.slice(i, i + 8);
    const results = await Promise.all(
      batch.map((p) => fetchPdpDetails(p.handle, stripHtml(p.body_html || "")))
    );
    batch.forEach((p, idx) => pdpMap.set(p.handle, results[idx]!));
    console.log(`Fetched PDP metadata ${Math.min(i + 8, rawProducts.length)}/${rawProducts.length}`);
  }

  const assetManifest: Array<Record<string, unknown>> = [];
  const sourceVerification: Array<Record<string, unknown>> = [];

  const normalizedProducts = rawProducts.map((p) => {
    const pdp = pdpMap.get(p.handle)!;
    const cols = colMembership.get(p.handle) ?? [];
    const cat = inferCategory(p, colMembership);
    const cleanTitle = decodeHtmlEntities(p.title);
    const plainBody = stripHtml(p.body_html || "");
    const fullDescription = pdp.whatItIs || plainBody || pdp.metaDescription || cleanTitle;
    const shortDesc =
      pdp.metaDescription ||
      plainBody.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ").slice(0, 220) ||
      cleanTitle;

    const variants = p.variants.map((v, idx) => {
      const pricePaise = Math.round(Number(v.price) * 100);
      const cmpPaise = v.compare_at_price
        ? Math.round(Number(v.compare_at_price) * 100)
        : undefined;
      const size =
        v.title && v.title !== "Default Title"
          ? decodeHtmlEntities(v.title)
          : parsePackSize(cleanTitle, p.handle);

      return {
        id: String(v.id),
        productId: String(p.id),
        sku: v.sku || `HYP-${p.id}-${idx + 1}`,
        name: v.title === "Default Title" ? size : decodeHtmlEntities(v.title),
        size,
        grams: v.grams,
        pricePaise,
        compareAtPricePaise:
          cmpPaise && cmpPaise > pricePaise ? cmpPaise : undefined,
        isAvailable: v.available,
        sourceVariantImage: v.featured_image?.src ?? null,
      };
    });

    const sourceImages = p.images.map((img) => {
      const ext = getExtFromUrl(img.src);
      const sep = img.src.includes("?") ? "&" : "?";
      const sizedUrl = `${img.src}${sep}width=1000`;
      const localTargetPath = `/assets/products/${p.handle}/${
        img.position === 1 ? `main${ext}` : `gallery/${img.position}${ext}`
      }`;
      const entry = {
        assetId: `AST-${p.id}-${img.position}`,
        productSlug: p.handle,
        productName: cleanTitle,
        position: img.position,
        placement: img.position === 1 ? "primary" : `gallery_${img.position}`,
        sourceUrl: sizedUrl,
        width: img.width,
        height: img.height,
        aspectRatio: img.height ? Number((img.width / img.height).toFixed(3)) : null,
        alt: decodeHtmlEntities(img.alt || `${cleanTitle} - view ${img.position}`),
        localTargetPath,
        rightsStatus: "local_dev_synced",
      };
      assetManifest.push(entry);
      return entry;
    });

    sourceVerification.push({
      productId: String(p.id),
      slug: p.handle,
      name: cleanTitle,
      sourceUrl: `https://letshyphen.com/products/${p.handle}`,
      canonicalUrl: pdp.canonicalUrl,
      verificationStatus: "verified_from_public_source",
      variantCount: variants.length,
      imageCount: sourceImages.length,
    });

    return {
      id: String(p.id),
      name: cleanTitle,
      slug: p.handle,
      brand: p.vendor || "HYPHEN",
      productType: p.product_type || cat.categoryName,
      categoryId: cat.categoryId,
      categoryName: cat.categoryName,
      collectionIds: cols.filter((c) => c.startsWith("col-")),
      concernIds: cols.filter((c) => c.startsWith("con-")),
      tags: p.tags,
      shortDescription: shortDesc,
      description: fullDescription,
      disclosedActives: pdp.extractedIngredients,
      usageInstructions: pdp.extractedHowToUse,
      variants,
      sourceImages,
      seo: {
        title: pdp.metaTitle || `${cleanTitle} | HYPHEN`,
        description: pdp.metaDescription || shortDesc,
        canonicalPath: `/products/${p.handle}`,
        sourceCanonicalUrl: pdp.canonicalUrl,
      },
      sourceUrl: `https://letshyphen.com/products/${p.handle}`,
      verificationStatus: "verified_from_public_source",
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    };
  });

  const homepageHtml = fs.readFileSync(path.join(researchDir, "homepage.html"), "utf8");
  const brandAssets = {
    auditedAt: new Date().toISOString(),
    sourceUrl: "https://letshyphen.com/",
    brandName: "HYPHEN",
    tagline: "Hyphen: Skincare by Kriti Sanon",
    description:
      "Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle.",
    assets: [
      {
        id: "BRD-LOGO-DESKTOP",
        role: "Official Wordmark SVG",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/LOGO_desktop_1_2.svg?v=1690127836&width=500",
        localTargetPath: "/assets/brand/logo/wordmark.svg",
      },
      {
        id: "BRD-FAVICON",
        role: "Official Favicon SVG",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/favicon.svg?crop=center&height=32&v=1690434858&width=32",
        localTargetPath: "/assets/brand/favicon/favicon.svg",
      },
      {
        id: "BRD-OG-IMAGE",
        role: "Open Graph Social Image",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/email-logo.jpg?height=628&pad_color=fff&v=1690288960&width=1200",
        localTargetPath: "/assets/brand/identity/og-image.jpg",
      },
      {
        id: "BRD-MEGA-MENU",
        role: "Mega Menu Editorial Banner",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Hyphen_Banner.jpg?v=1690370912&width=1500",
        localTargetPath: "/assets/brand/identity/mega-menu-banner.jpg",
      },
      {
        id: "CMP-HERO-1-DESKTOP",
        role: "Homepage Main Hero Banner (Desktop)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Homepage.jpg?v=1796297847&width=1780",
        localTargetPath: "/assets/campaigns/hero/desktop.jpg",
      },
      {
        id: "CMP-HERO-1-MOBILE",
        role: "Homepage Main Hero Banner (Mobile)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/mobile_HP_2.jpg?v=1796297847&width=750",
        localTargetPath: "/assets/campaigns/hero/mobile.jpg",
      },
      {
        id: "CMP-HERO-2-DESKTOP",
        role: "Happier Skin Campaign Banner (Desktop)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Happier_skin_Banner_-_Desktop.webp?v=1790683211&width=1780",
        localTargetPath: "/assets/campaigns/hero/happier-skin-desktop.webp",
      },
      {
        id: "CMP-HERO-2-MOBILE",
        role: "Happier Skin Campaign Banner (Mobile)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Happier_skin_Banner_-_Mobile.webp?v=1790683211&width=750",
        localTargetPath: "/assets/campaigns/hero/happier-skin-mobile.webp",
      },
      {
        id: "CMP-HERO-3-DESKTOP",
        role: "Skin Quenching Care Banner (Desktop)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Skin_Quenching_Care_-_Desktop.webp?v=1790683212&width=1780",
        localTargetPath: "/assets/campaigns/hero/skin-quenching-desktop.webp",
      },
      {
        id: "CMP-FOUNDER-KRITI-DESKTOP",
        role: "Kriti Sanon Brand Campaign Banner (Desktop)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Homepage_Banner_-_Desktop_ee7df308-c27d-4e3d-b56e-6a37f3864ceb.webp?v=1785220004&width=1780",
        localTargetPath: "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp",
      },
      {
        id: "CMP-FOUNDER-KRITI-MOBILE",
        role: "Kriti Sanon Brand Campaign Banner (Mobile)",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Homepage_Banner_-_Mobile_571d0a7e-f0c7-42fd-b7aa-3bda4d8e0de7.webp?v=1785220005&width=750",
        localTargetPath: "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-mobile.webp",
      },
      {
        id: "CAT-SERUMS",
        role: "Category Thumbnail - Face Serums",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Bestseller.jpg?v=1775730837&width=400",
        localTargetPath: "/assets/categories/serums/main.jpg",
      },
      {
        id: "CAT-SUNSCREEN",
        role: "Category Thumbnail - Sunscreens",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Sunscreen_0a70ba8c-f300-468c-b2d7-c22cdd3101ca.jpg?v=1775730837&width=400",
        localTargetPath: "/assets/categories/sunscreens/main.jpg",
      },
      {
        id: "CAT-CLEANSER",
        role: "Category Thumbnail - Cleansers",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Cleanser_b019b3c1-fba8-41b3-b3bf-cfe325a9e4e5.jpg?v=1775730837&width=400",
        localTargetPath: "/assets/categories/cleansers/main.jpg",
      },
      {
        id: "CAT-MOISTURIZER",
        role: "Category Thumbnail - Moisturizers",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Home_page_category_icon_bb600727-8750-49ce-aa7c-ec4856739c2c.webp?v=1789454123&width=400",
        localTargetPath: "/assets/categories/moisturizers/main.webp",
      },
      {
        id: "CAT-MASK",
        role: "Category Thumbnail - Masks & Toners",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/HP-Category-icons.png?v=1787655288&width=400",
        localTargetPath: "/assets/categories/masks-toners/main.png",
      },
      {
        id: "CAT-LIPBALM",
        role: "Category Thumbnail - Lip Care",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/Lip_Balm_ce1a4d52-4ca1-45a7-b028-a98d7ad44ac9.jpg?v=1775730837&width=400",
        localTargetPath: "/assets/categories/lip-care/main.jpg",
      },
      {
        id: "CAT-BODY",
        role: "Category Thumbnail - Body Care",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/range_2.jpg?v=1785244506&width=400",
        localTargetPath: "/assets/categories/body-care/main.jpg",
      },
      {
        id: "CAT-NEW",
        role: "Category Thumbnail - New Launches",
        sourceUrl: "https://letshyphen.com/cdn/shop/files/HP-Category-icons_1.png?v=1796283444&width=400",
        localTargetPath: "/assets/categories/new-launch/main.png",
      },
    ],
    socialLinks: [
      ...new Set(
        [...homepageHtml.matchAll(/https:\/\/(?:www\.)?(?:instagram\.com|youtube\.com|facebook\.com|linkedin\.com)\/[^\s"'<>]+/gi)].map(
          (m) => m[0]
        )
      ),
    ],
  };

  fs.writeFileSync(
    path.join(researchDir, "product-data.json"),
    JSON.stringify(normalizedProducts, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(researchDir, "asset-manifest.json"),
    JSON.stringify(assetManifest, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(researchDir, "brand-assets.json"),
    JSON.stringify(brandAssets, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(researchDir, "source-verification.json"),
    JSON.stringify(sourceVerification, null, 2),
    "utf8"
  );

  console.log(
    `Extraction complete: ${normalizedProducts.length} products, ${assetManifest.length} product images, ${brandAssets.assets.length} brand/campaign assets.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
