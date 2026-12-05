import { FREE_SHIPPING_THRESHOLD_PAISE, STANDARD_SHIPPING_PAISE } from "@/lib/pricing/calculator";
import { buildCanonicalUrl, SITE_URL } from "@/lib/seo/metadata";
import type { Product } from "@/types/commerce";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface MerchantFeedRow {
  id: string;
  itemGroupId: string;
  title: string;
  pricePaise: number;
  compareAtPricePaise?: number;
  availability: "in_stock" | "out_of_stock";
  link: string;
  imageLink: string;
  shippingInr: string;
}

function buildUniqueFeedId(
  rawSku: string,
  variantId: string,
  seenIds: Set<string>
): string {
  const candidate = rawSku.trim() || variantId;
  const resolved = seenIds.has(candidate) ? `${candidate}-${variantId}` : candidate;
  seenIds.add(resolved);
  return resolved;
}

export function projectMerchantFeedRows(products: Product[]): MerchantFeedRow[] {
  const seenIds = new Set<string>();
  return products
    .filter((p) => p.status === "active" && !p.seo.noindex)
    .flatMap((product) =>
      product.variants.map((variant) => {
        const feedId = buildUniqueFeedId(variant.sku, variant.id, seenIds);
        const available =
          variant.isAvailable && variant.stockOnHand - variant.stockReserved > 0
            ? "in_stock"
            : "out_of_stock";
        const shippingInr =
          variant.pricePaise >= FREE_SHIPPING_THRESHOLD_PAISE
            ? "0.00 INR"
            : `${(STANDARD_SHIPPING_PAISE / 100).toFixed(2)} INR`;

        return {
          id: feedId,
          itemGroupId: product.id,
          title: `${product.name}${variant.size && !product.name.includes(variant.size) ? ` - ${variant.size}` : ""}`,
          pricePaise: variant.pricePaise,
          compareAtPricePaise: variant.compareAtPricePaise,
          availability: available,
          link: buildCanonicalUrl(`/products/${product.slug}`),
          imageLink: product.image.url ? `${SITE_URL}${product.image.url}` : "",
          shippingInr,
        };
      })
    );
}

export function buildGoogleMerchantFeedXml(products: Product[]): string {
  const seenIds = new Set<string>();
  const itemsXml = products
    .filter((p) => p.status === "active" && !p.seo.noindex)
    .flatMap((product) =>
      product.variants.map((variant) => {
        const feedId = buildUniqueFeedId(variant.sku, variant.id, seenIds);
        const available =
          variant.isAvailable && variant.stockOnHand - variant.stockReserved > 0
            ? "in_stock"
            : "out_of_stock";
        const priceInr = `${(variant.pricePaise / 100).toFixed(2)} INR`;
        const saleTag =
          variant.compareAtPricePaise &&
          variant.compareAtPricePaise > variant.pricePaise
            ? `<g:price>${(variant.compareAtPricePaise / 100).toFixed(2)} INR</g:price>\n      <g:sale_price>${priceInr}</g:sale_price>`
            : `<g:price>${priceInr}</g:price>`;

        const shippingPrice =
          variant.pricePaise >= FREE_SHIPPING_THRESHOLD_PAISE
            ? "0.00 INR"
            : `${(STANDARD_SHIPPING_PAISE / 100).toFixed(2)} INR`;

        const additionalImages = product.gallery
          .map((g) => g.url)
          .filter((url) => url && url !== product.image.url)
          .slice(0, 9)
          .map(
            (url) =>
              `<g:additional_image_link>${SITE_URL}${escapeXml(url)}</g:additional_image_link>`
          )
          .join("\n      ");

        const title = `${product.name}${
          variant.size && !product.name.includes(variant.size)
            ? ` - ${variant.size}`
            : ""
        }`;

        return `    <item>
      <g:id>${escapeXml(feedId)}</g:id>
      <g:item_group_id>${escapeXml(product.id)}</g:item_group_id>
      <g:title>${escapeXml(title)}</g:title>
      <g:description>${escapeXml(product.shortDescription || product.description)}</g:description>
      <g:link>${escapeXml(buildCanonicalUrl(`/products/${product.slug}`))}</g:link>
      ${product.image.url ? `<g:image_link>${SITE_URL}${escapeXml(product.image.url)}</g:image_link>` : ""}
      ${additionalImages}
      <g:availability>${available}</g:availability>
      ${saleTag}
      <g:brand>${escapeXml(product.brand)}</g:brand>
      ${variant.gtin ? `<g:gtin>${escapeXml(variant.gtin)}</g:gtin>` : `<g:identifier_exists>no</g:identifier_exists>`}
      ${variant.mpn ? `<g:mpn>${escapeXml(variant.mpn)}</g:mpn>` : ""}
      <g:condition>new</g:condition>
      <g:product_type>${escapeXml(product.productType)}</g:product_type>
      <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Skin Care</g:google_product_category>
      <g:size>${escapeXml(variant.size)}</g:size>
      <g:shipping>
        <g:country>IN</g:country>
        <g:service>Standard India Shipping</g:service>
        <g:price>${shippingPrice}</g:price>
      </g:shipping>
    </item>`;
      })
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>HYPHEN Skincare Authorized Product Feed (shophyphen.in)</title>
    <link>${SITE_URL}</link>
    <description>Authoritative Google Merchant Center feed generated from verified catalogue data.</description>
${itemsXml}
  </channel>
</rss>`;
}
