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
        const shippingInr = "0.00 INR";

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

        const shippingPrice = "0.00 INR";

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

        const mpn = (variant.mpn || variant.sku || "").trim();
        const priceTierLabel =
          variant.pricePaise <= 30000
            ? "Under INR 300"
            : variant.pricePaise <= 50000
            ? "INR 300-500"
            : "Above INR 500";
        const campaignLabel = product.isBestseller
          ? "Bestseller"
          : product.isNewLaunch
          ? "New Launch"
          : "Core";
        const productDetailsXml = product.keyActives
          .slice(0, 4)
          .map(
            (act) => `<g:product_detail>
        <g:section_name>Key Actives</g:section_name>
        <g:attribute_name>${escapeXml(act.name)}</g:attribute_name>
        <g:attribute_value>${escapeXml(act.percentage || act.role || "Active")}</g:attribute_value>
      </g:product_detail>`
          )
          .join("\n      ");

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
      ${mpn ? `<g:mpn>${escapeXml(mpn)}</g:mpn>` : ""}
      <g:condition>new</g:condition>
      <g:age_group>adult</g:age_group>
      <g:gender>unisex</g:gender>
      <g:product_type>${escapeXml(product.productType)}</g:product_type>
      <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Skin Care</g:google_product_category>
      <g:size>${escapeXml(variant.size)}</g:size>
      <g:custom_label_0>${escapeXml(campaignLabel)}</g:custom_label_0>
      <g:custom_label_1>${escapeXml(priceTierLabel)}</g:custom_label_1>
      <g:custom_label_2>${escapeXml(product.routineStep)}</g:custom_label_2>
      ${productDetailsXml}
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
