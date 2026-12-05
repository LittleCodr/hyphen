import { listActiveProducts } from "@/lib/firestore/repository";
import { buildGoogleMerchantFeedXml } from "@/lib/seo/merchant-feed";

export const dynamic = "force-static";

export async function GET() {
  const products = await listActiveProducts();
  const xml = buildGoogleMerchantFeedXml(products);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
