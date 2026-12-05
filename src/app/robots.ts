import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/metadata";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api/",
          "/cart",
          "/checkout",
          "/account",
          "/orders",
          "/wishlist",
          "/search",
          "/pay-proxy",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
