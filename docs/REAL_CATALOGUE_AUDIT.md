# Real HYPHEN Catalogue Audit (`https://letshyphen.com/`)

## Discovery Summary
- **Source Sitemaps Inspected**:
  - `https://letshyphen.com/sitemap.xml`
  - `https://letshyphen.com/sitemap_products_1.xml` (69 product URLs)
  - `https://letshyphen.com/sitemap_collections_1.xml` (121 collections)
  - `https://letshyphen.com/sitemap_articles_1.xml` (26 articles)
  - `https://letshyphen.com/sitemap_pages_1.xml` (34 pages)
- **Active Public Catalogue Extracted**: **68 active products** and **68 independent variant records** via `/products.json` and individual PDP HTML verification (`research/product-data.json`, `src/data/verified-catalogue.generated.ts`).

## Category Breakdown (68 Verified Products)
- Face Serums: 10
- Sunscreens: 6
- Moisturizers: 9
- Cleansers: 10
- Lip Care: 13
- Masks, Toners & Mists: 5
- Body Care: 2
- Routines & Combos: 10
- Merch & Accessories: 3

## Verification Controls
- Zero fabricated products, zero invented prices, and zero synthetic reviews (`SEED_REVIEWS = []`).
- Every product record includes `sourceUrl` (`https://letshyphen.com/products/<slug>`), `verificationStatus: "verified_from_public_source"`, real SKU, real INR price & MRP (`compareAtPricePaise`), and real disclosed active percentages extracted from official PDPs.
