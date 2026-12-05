import { listActiveProducts } from "@/lib/firestore/repository";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shophyphen.in";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const products = await listActiveProducts();

  const itemsXml = products
    .flatMap((product) =>
      product.variants.map((variant) => {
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

        return `    <item>
      <g:id>${escapeXml(variant.sku)}</g:id>
      <g:item_group_id>${escapeXml(product.id)}</g:item_group_id>
      <g:title>${escapeXml(`${product.name} - ${variant.size}`)}</g:title>
      <g:description>${escapeXml(product.shortDescription)}</g:description>
      <g:link>${SITE_URL}/products/${escapeXml(product.slug)}</g:link>
      ${product.image.url ? `<g:image_link>${SITE_URL}${escapeXml(product.image.url)}</g:image_link>` : ""}
      <g:availability>${available}</g:availability>
      ${saleTag}
      <g:brand>${escapeXml(product.brand)}</g:brand>
      ${variant.gtin ? `<g:gtin>${escapeXml(variant.gtin)}</g:gtin>` : `<g:identifier_exists>no</g:identifier_exists>`}
      <g:condition>new</g:condition>
      <g:product_type>${escapeXml(product.productType)}</g:product_type>
      <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Skin Care</g:google_product_category>
      <g:size>${escapeXml(variant.size)}</g:size>
    </item>`;
      })
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>HYPHEN Clinical Skincare Product Feed</title>
    <link>${SITE_URL}</link>
    <description>Authoritative Google Merchant Center feed generated from catalogue data.</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
