# SEO, Metadata & Structured Data Audit

## Implemented Infrastructure
- **Dynamic Per-Product Metadata**: `src/app/products/[slug]/page.tsx` generates unique `<title>`, `<meta name="description">`, canonical URLs, and Open Graph tags directly from the 68 verified records.
- **XML Sitemap & Robots**: `src/app/sitemap.ts` outputs all 68 products, 4 collections, 5 ingredients, 5 concerns, 2 routines, 2 editorial articles, and static pages. `src/app/robots.ts` disallows `/admin`, `/api/`, `/cart`, `/checkout`, `/account`, and `/orders`.
- **JSON-LD (`src/lib/seo/jsonld.ts`)**:
  - `Organization` and `WebSite` (with `SearchAction`) in `src/app/layout.tsx`
  - `Product` + `Offer` (INR currency, `InStock` / `OutOfStock` aligned with inventory) + `BreadcrumbList` on every PDP
  - `Article` on editorial guides
  - `AggregateRating` is strictly omitted when `reviewCount === 0` (no fabricated rating markup).
- **Google Merchant Center Feed**: `/api/feeds/google-shopping` dynamically emits RSS 2.0 XML (`g:` namespace) across all 68 verified products/variants, with feed diagnostics in `/admin` (`merchant` tab).
