# 13 — SEO Strategy

- **Server-Rendered Indexable Content**: All product, collection, ingredient, concern, routine, and editorial routes render full semantic HTML on the server.
- **Metadata & Canonicals**: `generateMetadata()` on every dynamic route produces unique titles, descriptions, Open Graph, Twitter cards, and canonical URLs (`NEXT_PUBLIC_SITE_URL`).
- **XML Sitemaps & Robots**: `app/sitemap.ts` outputs all active products, collections, ingredients, concerns, routines, editorial articles, and static pages. `app/robots.ts` disallows `/admin`, `/api`, `/cart`, `/checkout`, `/account`, `/orders`.
- **JSON-LD Structured Data**: `Organization`, `WebSite` (with SearchAction), `BreadcrumbList`, `Product` + `Offer` (INR, availability), `Article`, and `AggregateRating` (only when genuine `reviewCount > 0`).
- **Faceted Navigation Control**: Query-string filter combinations on `/shop` use `noindex, follow` canonicalized to `/shop` or the primary collection to prevent duplicate-content bloat.
