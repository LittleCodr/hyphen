import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/metadata";

export const dynamic = "force-static";

const DISALLOW_TRANSACTIONAL = [
  "/admin",
  "/api/",
  "/cart",
  "/checkout",
  "/account",
  "/orders",
  "/wishlist",
  "/search",
  "/pay-proxy",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW_TRANSACTIONAL,
      },
      {
        userAgent: [
          "Googlebot",
          "Googlebot-Image",
          "StoreBot-Google",
          "Google-Extended",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Applebot-Extended",
        ],
        allow: "/",
        disallow: DISALLOW_TRANSACTIONAL,
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/image-sitemap.xml`],
  };
}
