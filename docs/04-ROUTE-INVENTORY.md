# 04 — Route Inventory

See [route-inventory.csv](file:///Users/mayank/hyphen/docs/route-inventory.csv) for the machine-readable inventory.

## Storefront Routes
- `/` — Homepage (Hero, Bestsellers, Concerns, Ingredients, Routines, Editorial, Newsletter)
- `/shop` — Full catalogue with multi-facet filtering & sorting
- `/collections/[slug]` — Collection landing page (category, concern, routine, new-launch, bestsellers)
- `/products/[slug]` — Product detail page (gallery, 3D bottle viewer, variants, pincode check, ingredients, FAQs, reviews)
- `/ingredients/[slug]` — Ingredient guide & matching products
- `/concerns/[slug]` — Skin concern guide & matching products
- `/routines/[slug]` — Curated AM/PM routine guide & bundle
- `/editorial` & `/editorial/[slug]` — Skin School editorial hub and articles
- `/about`, `/contact`, `/policies/[slug]` — Brand story, support, and legal policies (Privacy, Terms, Shipping, Returns)
- `/search` — Dedicated search results page
- `/cart` — Full cart page (mirrors CartDrawer)
- `/checkout` — Multi-step server-validated checkout
- `/account` & `/orders` & `/orders/[id]` — Customer profile, saved addresses, wishlist, order history & tracking

## Admin Routes (`/admin`)
- `/admin/dashboard` — KPIs, recent orders, low-stock alerts
- `/admin/products` — Product & variant CRUD
- `/admin/collections` — Collection management
- `/admin/inventory` — Stock levels & movement log
- `/admin/orders` — Order management & status transitions
- `/admin/promotions` — Coupons & bundles
- `/admin/reviews` — Review moderation
- `/admin/content` — Homepage sections & editorial articles
- `/admin/seo` — Metadata & redirects
- `/admin/merchant` — Google Merchant Center feed diagnostics

## API Routes (`/api`)
- `/api/health` — System health check
- `/api/search` — Structured catalogue search
- `/api/cart` — Cart CRUD & coupon validation
- `/api/checkout` — Authoritative order & Razorpay order creation
- `/api/payments/verify` — Server-side Razorpay signature verification
- `/api/webhooks/razorpay` — Idempotent webhook handler
- `/api/shipping/serviceability` — Pincode serviceability check
- `/api/reviews` — Genuine review submission (purchase-verified)
- `/api/feeds/google-shopping` — Google Merchant Center XML/TSV feed
- `/api/admin/*` — Role-protected admin mutations with audit logging
