import fs from "node:fs";
import path from "node:path";

interface SitemapEntry {
  url: string;
  handle: string;
  lastmod?: string;
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "HYPHEN-Catalog-Research-Audit/1.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.text();
}

async function main() {
  const researchDir = path.join(process.cwd(), "research");
  fs.mkdirSync(researchDir, { recursive: true });

  const sitemapIndexXml = await fetchText("https://letshyphen.com/sitemap.xml");
  const childSitemaps = [...sitemapIndexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1]!.replace(/&amp;/g, "&")
  );

  const productSitemapUrl = childSitemaps.find((u) => u.includes("sitemap_products_"));
  const collectionSitemapUrl = childSitemaps.find((u) => u.includes("sitemap_collections_"));
  const articleSitemapUrl = childSitemaps.find((u) => u.includes("sitemap_articles_"));
  const pageSitemapUrl = childSitemaps.find((u) => u.includes("sitemap_pages_"));

  const parseLocs = (xml: string): SitemapEntry[] => {
    const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    return blocks
      .map((b) => {
        const url = b[1]?.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "";
        const lastmod = b[1]?.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
        const handle = url.split("/").filter(Boolean).pop() ?? "";
        return { url, handle, lastmod };
      })
      .filter((e) => e.url && !e.url.endsWith("/products"));
  };

  const [productsXml, collectionsXml, articlesXml, pagesXml] = await Promise.all([
    productSitemapUrl ? fetchText(productSitemapUrl) : Promise.resolve(""),
    collectionSitemapUrl ? fetchText(collectionSitemapUrl) : Promise.resolve(""),
    articleSitemapUrl ? fetchText(articleSitemapUrl) : Promise.resolve(""),
    pageSitemapUrl ? fetchText(pageSitemapUrl) : Promise.resolve(""),
  ]);

  const products = parseLocs(productsXml);
  const collections = parseLocs(collectionsXml);
  const articles = parseLocs(articlesXml);
  const pages = parseLocs(pagesXml);

  const output = {
    discoveredAt: new Date().toISOString(),
    source: "https://letshyphen.com/sitemap.xml",
    counts: {
      products: products.length,
      collections: collections.length,
      articles: articles.length,
      pages: pages.length,
    },
    products,
    collections,
    articles,
    pages,
  };

  fs.writeFileSync(
    path.join(researchDir, "product-urls.json"),
    JSON.stringify(output, null, 2),
    "utf8"
  );
  console.log("Discovered:", output.counts);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
