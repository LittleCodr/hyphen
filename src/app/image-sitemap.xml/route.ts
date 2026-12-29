import { listActiveProducts, listPublishedArticles } from "@/lib/firestore/repository";
import {
  buildCanonicalUrl,
  DUPLICATE_PRODUCT_CANONICAL_SLUG,
  SITE_URL,
} from "@/lib/seo/metadata";

export const dynamic = "force-static";

function esc(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function abs(url: string): string {
  return url.startsWith("http")
    ? url
    : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export async function GET() {
  const [products, articles] = await Promise.all([
    listActiveProducts(),
    listPublishedArticles(),
  ]);

  const urlNodes: string[] = [];

  // Homepage & About Kriti Sanon campaign imagery
  urlNodes.push(`  <url>
    <loc>${esc(buildCanonicalUrl("/"))}</loc>
    <image:image>
      <image:loc>${esc(abs("/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"))}</image:loc>
      <image:title>HYPHEN Skincare Co-Founded by Kriti Sanon</image:title>
      <image:caption>Official HYPHEN skincare campaign featuring co-founder Kriti Sanon on shophyphen.in</image:caption>
    </image:image>
    <image:image>
      <image:loc>${esc(abs("/assets/campaigns/hero/desktop.jpg"))}</image:loc>
      <image:title>HYPHEN New Launches — Clinical Indian Skincare</image:title>
      <image:caption>HYPHEN Hydra Biome Mist, SOS Recovery Cream and Filter Shield SPF 50</image:caption>
    </image:image>
  </url>`);

  urlNodes.push(`  <url>
    <loc>${esc(buildCanonicalUrl("/about"))}</loc>
    <image:image>
      <image:loc>${esc(abs("/assets/about/27-about-the-brand.jpg"))}</image:loc>
      <image:title>About HYPHEN — 100% Vegan PETA Certified Skincare</image:title>
      <image:caption>HYPHEN clean science-backed skincare brand overview</image:caption>
    </image:image>
  </url>`);

  for (const product of products) {
    if (
      product.status !== "active" ||
      product.seo.noindex ||
      DUPLICATE_PRODUCT_CANONICAL_SLUG[product.slug]
    ) {
      continue;
    }
    const imgs = [
      ...(product.image.url
        ? [{ url: product.image.url, alt: product.image.alt || product.name }]
        : []),
      ...product.gallery.filter((g) => g.url && g.url !== product.image.url),
    ].slice(0, 6);

    if (imgs.length === 0) continue;

    const imgTags = imgs
      .map(
        (img, idx) => `    <image:image>
      <image:loc>${esc(abs(img.url))}</image:loc>
      <image:title>${esc(`${product.name}${idx > 0 ? ` — View ${idx + 1}` : ""}`)}</image:title>
      <image:caption>${esc(img.alt || product.shortDescription || product.name)}</image:caption>
    </image:image>`
      )
      .join("\n");

    urlNodes.push(`  <url>
    <loc>${esc(buildCanonicalUrl(`/products/${product.slug}`))}</loc>
${imgTags}
  </url>`);
  }

  for (const art of articles) {
    if (!art.imageUrl) continue;
    urlNodes.push(`  <url>
    <loc>${esc(buildCanonicalUrl(`/editorial/${art.slug}`))}</loc>
    <image:image>
      <image:loc>${esc(abs(art.imageUrl))}</image:loc>
      <image:title>${esc(art.title)}</image:title>
      <image:caption>${esc(art.excerpt)}</image:caption>
    </image:image>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlNodes.join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
