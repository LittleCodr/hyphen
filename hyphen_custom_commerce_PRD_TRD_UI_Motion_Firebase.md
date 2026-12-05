# HYPHEN-Inspired Custom Commerce Platform

## Product Requirements Document (PRD), Technical Requirements Document (TRD), UI/UX Specification, GSAP Motion Bible, 3D Specification, Firestore Data Model, SEO Plan and Delivery Runbook

**Reference for research:** https://letshyphen.com/\
**Proposed target:** https://shophyphen.in/\
**Frontend:** Next.js App Router, React, TypeScript\
**Motion:** GSAP 3, ScrollTrigger, Flip, Observer, Lenis, Three.js /
React Three Fiber where justified\
**Backend and primary database:** Firebase Authentication, Cloud
Firestore, Firebase Storage, Cloud Functions / trusted server handlers\
**Commerce:** Razorpay or approved gateway; shipping provider
integration\
**Status:** Engineering specification for an autonomous coding agent

> **Brand and domain authorization gate:** HYPHEN is an existing brand.
> Before using its name, marks, product imagery, packaging, founder
> imagery, campaign videos, copy, reviews, or presenting the site as an
> official destination, obtain written authorization from the rights
> holder and confirm that the target domain is authorized. A domain name
> alone does not confer brand rights. If authorization is unavailable,
> build an independently branded skincare store with original identity
> and properly licensed assets. Do not impersonate the brand, imply
> endorsement, or publish an unofficial store as an official HYPHEN
> store. Do not bypass access controls, anti-bot controls or technical
> restrictions during research.

------------------------------------------------------------------------

# 0. Executive Summary

Build a fully custom, production-grade skincare e-commerce platform
using Next.js and Firebase. The platform must be visually exceptional,
motion-rich, responsive, accessible, performant, secure, measurable and
operationally complete.

This is not a static clone, theme customization or homepage-only
prototype. It is a full commerce product comprising:

-   Public storefront
-   Homepage and campaign landing pages
-   Product catalogue
-   Collection and category discovery
-   Ingredient and skin-concern discovery
-   Product detail pages
-   Search, filters and sorting
-   Cart and checkout
-   Customer authentication and accounts
-   Orders, payment state and shipment tracking
-   Product reviews and Q&A, only where genuine data and moderation
    exist
-   Admin console
-   Catalogue and inventory management
-   Content management
-   Promotions and coupons
-   SEO and structured data
-   Google Merchant Center feed
-   Analytics and conversion tracking
-   Firebase security rules and operational monitoring

The experience should combine editorial skincare art direction, strong
product merchandising, precise typography, high-quality photography,
sophisticated transitions, carefully staged 3D elements and GSAP motion.
Animation must reinforce product storytelling and usability; it must
never make the site slow, confusing, inaccessible or difficult to
purchase from.

## 0.1 Non-negotiable engineering principles

1.  Use Next.js App Router and TypeScript throughout.
2.  Use Firestore as the primary application database. Do not silently
    introduce PostgreSQL as the primary source of truth.
3.  Use Firebase Authentication for identity and Firebase Admin SDK only
    in trusted server environments.
4.  Use Cloud Storage for authorized media and customer-uploaded assets.
5.  Use Cloud Functions or trusted server-side handlers for privileged
    and asynchronous workflows where appropriate.
6.  Treat verified payment provider events and server state as
    authoritative. Never trust client-reported payment success.
7.  Keep product prices, stock, discounts, tax and order totals
    server-authoritative.
8.  Use GSAP intentionally, with lifecycle cleanup and reduced-motion
    support.
9.  Use 3D selectively. A 3D scene must justify its download, GPU and
    battery cost.
10. Build real functionality. No fake reviews, fake inventory, fake
    scarcity, fake payment success or decorative controls pretending to
    work.
11. Research the reference thoroughly, but use only content and assets
    authorized for intended commercial use.
12. Do not claim a Google ranking position or performance score without
    measured evidence.

------------------------------------------------------------------------

# 1. Product Vision and Goals

## 1.1 Product vision

Create a premium, modern skincare commerce experience that helps
shoppers discover products by need, ingredient, skin type, concern and
routine, understand what they are buying, and complete a reliable
purchase with minimal friction.

## 1.2 Business goals

-   Increase qualified product discovery.
-   Improve product detail engagement.
-   Improve add-to-cart and checkout completion.
-   Increase average order value through relevant bundles and routines.
-   Support repeat purchase and customer retention.
-   Make catalogue updates possible through an admin interface.
-   Build durable organic search visibility.
-   Maintain accurate catalogue information across storefront,
    structured data and Merchant Center.
-   Give operators reliable visibility into orders, payments,
    fulfilment, refunds and inventory.

## 1.3 User goals

Customers should be able to:

-   Understand the brand and product range quickly.
-   Find products for a relevant skin concern or routine.
-   Compare products and ingredients without misleading claims.
-   See clear pricing, quantity, availability, delivery and return
    information.
-   Purchase as a guest or registered customer, depending on business
    policy.
-   Receive reliable order confirmation and status updates.
-   Manage addresses and view order history.
-   Contact support when an order or product issue arises.

## 1.4 Success metrics

Instrument these metrics before optimization:

  -----------------------------------------------------------------------
  Area                                Metric
  ----------------------------------- -----------------------------------
  Acquisition                         Organic sessions, qualified landing
                                      sessions, branded/non-branded query
                                      mix

  Discovery                           Search usage, collection
                                      engagement, filter usage,
                                      product-list click-through

  Product                             Product detail engagement, gallery
                                      interaction, ingredient accordion
                                      engagement

  Commerce                            Add-to-cart rate, checkout start
                                      rate, payment success rate,
                                      conversion rate

  Revenue                             Gross merchandise value, net
                                      revenue, average order value,
                                      revenue per session

  Retention                           Repeat purchase rate, returning
                                      customer rate, reorder interval

  Operations                          Order processing time, cancellation
                                      rate, refund rate, fulfilment delay

  Performance                         Core Web Vitals, page weight, JS
                                      errors, image/video load
                                      performance

  Reliability                         Checkout error rate, webhook
                                      processing failures, Firestore
                                      errors
  -----------------------------------------------------------------------

Do not invent baseline values. Establish baselines after analytics are
verified, then set targets with the business owner.

------------------------------------------------------------------------

# 2. Research and Reference Audit

## 2.1 Research scope

Audit the publicly accessible reference website at
`https://letshyphen.com/`. Cover all discoverable routes and
interactions, not only the homepage.

Investigate:

-   Homepage
-   Header and announcement bar
-   Desktop navigation and mega menus
-   Mobile navigation
-   Search
-   Product collections
-   Product detail pages
-   Ingredient discovery pages
-   Skin concern pages
-   Routine or quiz flows
-   Editorial/blog content
-   Brand/about pages
-   FAQ and support pages
-   Cart
-   Publicly accessible checkout steps, without submitting real
    transactions
-   Account entry points
-   Footer
-   Policies
-   Promotional campaigns

Discover routes using public navigation, public sitemap and robots
files, internal links, canonical tags and public product/collection
pages. Do not circumvent access controls or anti-bot systems.

## 2.2 Audit outputs

Create these files before implementation:

-   `docs/reference-audit.md`
-   `docs/route-inventory.csv`
-   `docs/component-inventory.md`
-   `docs/interaction-inventory.md`
-   `docs/asset-inventory.csv`
-   `docs/content-and-data-gaps.md`
-   `docs/design-tokens.md`
-   `docs/mobile-audit.md`

For each route, record URL, page type, purpose, content blocks,
navigation relationships, CTA destinations, data requirements,
responsive behaviour, interactive behaviour, metadata, canonical,
structured data, authorized asset availability and implementation notes.

## 2.3 Visual evidence

Capture reference screenshots at relevant desktop, tablet and mobile
viewports where access permits. Record dimensions and interaction
states. Screenshots are reference evidence, not production assets and
must not be used as a substitute for actual implementation.

## 2.4 Product and content extraction

Build a catalogue inventory from publicly accessible and authorized
product pages. Verify each product against its product detail page
rather than relying on search snippets or third-party catalogues.

For each product, record:

-   Exact product name and slug
-   Product category and subcategory
-   Variant names and sizes
-   SKU and GTIN if supplied
-   Price and compare-at price
-   Currency and availability
-   Product description and benefits
-   Full ingredients and usage instructions
-   Warnings
-   Skin types and concerns, if stated
-   Product claims and supporting evidence
-   Product gallery and media references
-   Verified review data, if authorized
-   SEO title and description
-   Canonical URL
-   Missing or unverified fields

Do not invent ingredients, efficacy percentages, dermatologist
endorsements, clinical claims, review content, ratings, certifications
or inventory.

## 2.5 Asset governance

Every asset must have a record containing asset ID, file name, source,
type, dimensions, aspect ratio, file size, format, rights status,
intended placement, alt text, responsive variants and optimization
status.

Use original, owned or properly licensed assets only. Do not scrape and
commercially reuse protected videos, photographs, logos, packaging
renders, creator content or campaign materials without permission. Do
not hotlink third-party assets in production.

------------------------------------------------------------------------

# 3. Scope and Functional Requirements

## 3.1 Storefront

The storefront must provide:

-   Responsive homepage
-   Announcement bar
-   Header and navigation
-   Desktop mega menus
-   Mobile navigation drawer
-   Search overlay and results
-   Product listing pages
-   Collections
-   Product detail pages
-   Ingredient pages
-   Skin concern pages
-   Routine discovery
-   Editorial/blog pages
-   About and support pages
-   Policy pages
-   Cart drawer and cart page
-   Checkout
-   Account and order history
-   Order tracking

## 3.2 Catalogue discovery

Customers should be able to browse by product category, ingredient, skin
concern, skin type, routine step, featured collection, real bestsellers,
actual new arrivals, price and availability.

Filters must be based on structured product data, not hardcoded labels
that do not map to catalogue records.

## 3.3 Search

Search should support product name, product type, ingredient, skin
concern, category, synonyms, suggestions, empty state, no-results state
and search analytics.

Firestore is not a full-text search engine. If typo tolerance, ranking,
synonyms or faceting are required, integrate a dedicated search service
or maintain a search index. Do not pretend basic substring matching is
equivalent to full-text search.

## 3.4 Product detail page

Every product page must be data-driven and reusable.

Required modules:

1.  Breadcrumbs
2.  Product gallery
3.  Product video, if authorized and available
4.  Product name
5.  Variant/size selector
6.  Price and genuine discount
7.  Verified rating and review count
8.  Concise description
9.  Availability
10. Pincode/delivery check, if serviceability API exists
11. Quantity selector
12. Add to cart
13. Buy now
14. Shipping and return summary
15. Product overview
16. Ingredients and ingredient explanations
17. Usage instructions
18. Warnings
19. Full ingredient list
20. FAQs
21. Genuine reviews
22. Related products
23. Routine recommendations
24. Recently viewed products

All content must be sourced from the product record or approved CMS
content.

## 3.5 Cart

Support guest cart, authenticated cart, cart merge on login,
variant-aware items, quantity updates, item removal, coupon validation,
shipping estimate, tax calculation, order summary and relevant
cross-sells.

The server must revalidate price, discount, stock and product status at
checkout. Client cart values are not authoritative.

## 3.6 Checkout

Implement a clear checkout:

1.  Contact information
2.  Shipping address
3.  Delivery/serviceability
4.  Shipping method
5.  Payment
6.  Confirmation

Support guest checkout if approved. Use server-side validation. Do not
store raw card details. Integrate the selected payment provider using
its official checkout and server verification flow.

## 3.7 Orders

Define a state machine with states such as:

-   `pending_payment`
-   `payment_processing`
-   `paid`
-   `confirmed`
-   `processing`
-   `packed`
-   `shipped`
-   `out_for_delivery`
-   `delivered`
-   `cancelled`
-   `refund_pending`
-   `partially_refunded`
-   `refunded`
-   `payment_failed`

Document allowed transitions. Record status history with actor,
timestamp, source and reason.

## 3.8 Customer account

Support sign in, sign up, password reset, approved social/phone
authentication, profile, saved addresses, order history, order details,
wishlist, account deletion and consent preferences.

## 3.9 Reviews and Q&A

Only publish genuine reviews. Define submission rules, purchase
verification, moderation, reporting, abuse prevention, media upload
restrictions, rating aggregation and display order. Never generate
synthetic reviews.

## 3.10 Admin console

Build a protected `/admin` application with role-based access.

Modules:

-   Overview dashboard
-   Products and variants
-   Categories and collections
-   Ingredients and skin concerns
-   Media library
-   Inventory
-   Orders
-   Payments and refunds
-   Shipments
-   Customers
-   Coupons and bundles
-   Reviews
-   Editorial content
-   Homepage sections
-   SEO and redirects
-   Merchant feed diagnostics
-   Analytics
-   Audit logs
-   Settings

Every mutation must be authorized server-side and recorded in an audit
log.

------------------------------------------------------------------------

# 4. UI/UX Design Specification

## 4.1 Art direction

Derive the design from the audited reference, not from a generic
skincare template. The final experience should feel premium, editorial,
science-aware and product-focused.

Desired qualities:

-   High-quality product presentation
-   Strong visual hierarchy
-   Elegant editorial typography
-   Distinctive campaign imagery
-   Clear ingredient storytelling
-   Restrained decorative effects
-   Consistent spacing
-   Deliberate colour contrast
-   Excellent mobile composition
-   Strong conversion hierarchy

Avoid generic gradients, excessive glassmorphism, random floating cards,
repetitive rounded rectangles, overuse of parallax, unnecessary cursor
gimmicks, constant motion, unlicensed stock imagery and unreadable
microcopy.

## 4.2 Design system

Create central tokens for brand, neutral and semantic colours; surfaces;
typography; spacing; containers; grid gutters; breakpoints; borders;
radii; shadows; z-index; motion durations and easing curves.

Use CSS variables. Components must consume tokens rather than inventing
local values.

## 4.3 Typography

Choose licensed fonts after inspecting the reference. Define display,
heading, body and UI faces where needed. Use responsive `clamp()`
values. Keep body text readable and line lengths controlled.

## 4.4 Layout grid

Define max-width containers, desktop columns, tablet adaptation, mobile
gutters, section spacing, product grid density and editorial image
ratios. Use CSS Grid and Flexbox. Avoid arbitrary absolute positioning
for core layout.

## 4.5 Component library

Create reusable components:

-   AnnouncementBar
-   SiteHeader
-   DesktopNav
-   MegaMenu
-   MobileNavDrawer
-   SearchDialog
-   HeroSection
-   CampaignBanner
-   ProductCard
-   ProductGrid
-   CollectionHeader
-   FilterDrawer
-   SortMenu
-   ProductGallery
-   ProductPurchasePanel
-   PriceDisplay
-   VariantSelector
-   QuantitySelector
-   AddToCartButton
-   CartDrawer
-   CartLineItem
-   CheckoutStepper
-   AddressForm
-   PaymentPanel
-   Accordion
-   IngredientCard
-   ConcernCard
-   ReviewCard
-   EditorialCard
-   NewsletterForm
-   Footer
-   Toast
-   Modal
-   Skeleton
-   EmptyState
-   ErrorState

Each component needs defined props, loading state, error state, empty
state and accessibility behaviour where applicable.

## 4.6 Homepage UI requirements

The exact homepage sections must follow the reference audit. Evaluate
announcement bar, header, hero, featured collections, product discovery,
ingredient discovery, concern discovery, brand/science storytelling,
campaign/editorial media, genuine social proof, editorial content,
newsletter and footer.

Do not invent claims or statistics to fill visual space.

## 4.7 Product listing UI

Cards should include relevant product image, name, variant/size, price,
genuine sale price, verified rating, data-backed badge and quick add
where variant choice is unambiguous. Mobile must not depend on hover.

## 4.8 Product detail UI

Desktop: product gallery and purchase panel in a clear two-column
composition. A sticky panel must not cover the footer or content.

Mobile: gallery first; product name and price visible early; variant and
quantity controls accessible; add-to-cart easy to reach; sticky bottom
purchase bar must account for safe-area insets; accordions must be
accessible.

## 4.9 Responsive breakpoints and test widths

Test at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920
pixels. Compose mobile-specific layouts where needed. No horizontal
overflow, clipped CTAs, overlapping text or inaccessible controls.

------------------------------------------------------------------------

# 5. Motion Design Bible: GSAP at a High Standard

## 5.1 Motion philosophy

Motion must communicate hierarchy, materiality, product quality and
continuity. The site should feel alive, but never exhausting.

Use GSAP as the primary orchestration tool. Use CSS transitions for
simple hover and state changes. Use Three.js / React Three Fiber only
for scenes that materially benefit from 3D.

Do not animate every element simply because animation is possible.

## 5.2 Motion architecture

Create:

-   `lib/motion/gsap.ts`
-   `lib/motion/timings.ts`
-   `lib/motion/easings.ts`
-   `lib/motion/presets.ts`
-   `lib/motion/reduced-motion.ts`
-   `hooks/useGsapContext.ts`
-   `hooks/useScrollTrigger.ts`

Use GSAP contexts and cleanup. Register plugins centrally. Avoid
registering plugins repeatedly in components.

## 5.3 Motion tokens

Define named motion tokens: `instant`, `micro`, `fast`, `standard`,
`slow`, `cinematic`. Define easing presets for UI feedback, product
reveal, editorial reveal, page transitions, menu transitions and scroll
storytelling. Test durations in context.

## 5.4 Hero motion

The hero may include staggered text reveal, masked image entrance,
product depth/parallax, controlled background movement, CTA entrance,
scroll cue, subtle lighting shift and scroll-linked transition into the
next section.

The initial visible content must remain available immediately. Do not
hide the whole hero until animation completes. Provide a stable first
frame and reduced-motion fallback.

## 5.5 Navigation motion

Implement header state transition, mega menu reveal, image/text stagger,
search overlay, mobile drawer and focus/active feedback. Menus must work
with pointer, touch and keyboard.

## 5.6 Product motion

Potential effects include product image mask reveal, gallery crossfade,
thumbnail active transition, accessible zoom/pan, product detail
stagger, accordion transitions, related product reveal, add-to-cart
feedback and cart drawer transition.

Do not delay purchase actions or cause layout shifts.

## 5.7 ScrollTrigger storytelling

Use for ingredient storytelling, product texture sections, editorial
transitions, controlled pinned sections, horizontal galleries and
campaign storytelling. Pinned sections must remain usable on mobile.
Disable or simplify pinning when viewport, input or reduced-motion
settings make it inappropriate.

## 5.8 3D and WebGL strategy

Use Three.js or React Three Fiber selectively.

Potential justified uses:

-   Interactive product bottle turntable
-   Ingredient molecule visualization
-   Abstract liquid or texture simulation
-   Product material/packaging showcase
-   Controlled hero 3D scene

Requirements:

-   Static image fallback
-   Lazy-loaded 3D scene
-   Compressed geometry and textures
-   Limited draw calls
-   Device-aware quality settings
-   Capped pixel ratio
-   Pause rendering when off-screen
-   Reduced-motion support
-   No unnecessary real-time physics
-   Avoid expensive mobile post-processing
-   Prevent WebGL context leaks
-   Dispose geometries, materials and textures
-   Test on low-end Android devices

A 3D scene must not be required to understand the product or complete a
purchase.

## 5.9 Lenis integration

If using Lenis, integrate with GSAP ticker correctly, avoid competing
scroll controllers, preserve native keyboard and anchor behaviour,
verify browser history and focus, respect reduced motion, test touch
scrolling and keep ScrollTrigger synchronized.

Do not hijack scrolling in a way that harms accessibility or browser
expectations.

## 5.10 Motion performance budget

Define budgets for initial JS, 3D chunk size, hero media, fonts, total
page weight and main-thread work. Load non-critical motion code after
initial content. Use dynamic imports for 3D and heavy effects. Do not
autoplay large videos without poster/loading strategy.

------------------------------------------------------------------------

# 6. Technical Requirements Document (TRD)

## 6.1 Technology stack

Frontend: - Next.js App Router - React - TypeScript strict mode -
Tailwind CSS or token-based CSS - GSAP 3 - ScrollTrigger - Lenis, if
validated - Three.js / React Three Fiber for justified 3D - Zod - React
Hook Form - Lucide or approved icon system

Firebase: - Firebase Authentication - Cloud Firestore - Firebase
Storage - Firebase Cloud Messaging, if required - Firebase App Check -
Firebase Admin SDK - Cloud Functions for Firebase or trusted server
handlers - Firebase Emulator Suite

Commerce: - Razorpay or approved payment gateway - Shipping/courier
API - Email/SMS provider, if configured - GA4 - Google Tag Manager -
Search Console - Merchant Center

## 6.2 Application architecture

Use a modular monolith initially.

Layers:

1.  Presentation
2.  Application/services
3.  Domain/business rules
4.  Data access
5.  Integration adapters
6.  Background processing

The UI must not contain authoritative pricing, inventory, payment or
order transition logic.

## 6.3 Next.js rendering strategy

Use Server Components for indexable content and initial data. Use Client
Components for interactive UI. Use Server Actions or Route Handlers for
trusted mutations. Generate dynamic metadata for product and collection
pages. Use static generation/revalidation for stable catalogue content
where appropriate. Use dynamic rendering for personalized account and
cart content. Explicitly invalidate cache after catalogue changes. Never
publicly cache customer-specific or order-specific data.

## 6.4 Suggested project structure

``` text
app/
  (storefront)/
    page.tsx
    shop/
    collections/[slug]/
    products/[slug]/
    ingredients/[slug]/
    concerns/[slug]/
    routines/[slug]/
    editorial/
    editorial/[slug]/
    about/
    contact/
    search/
    cart/
    checkout/
    account/
    orders/
    policies/[slug]/
  admin/
    layout.tsx
    dashboard/
    products/
    collections/
    inventory/
    orders/
    customers/
    promotions/
    reviews/
    content/
    seo/
    merchant/
    settings/
  api/
    checkout/
    payments/
    webhooks/
    search/
    feeds/
    account/
components/
  ui/
  layout/
  navigation/
  hero/
  products/
  collections/
  gallery/
  cart/
  checkout/
  editorial/
  ingredients/
  motion/
  three/
  admin/
lib/
  firebase/
  auth/
  firestore/
  commerce/
  pricing/
  inventory/
  payments/
  shipping/
  seo/
  analytics/
  motion/
  security/
  validation/
  cache/
functions/
  src/
    payments/
    orders/
    inventory/
    notifications/
    scheduled/
docs/
tests/
  unit/
  integration/
  e2e/
public/
  assets/
```

------------------------------------------------------------------------

# 7. Firebase and Firestore Data Architecture

Firestore is the primary database in this specification. It is a
document database, not a relational database. Do not model it as one
giant document or assume joins, transactions or query patterns behave
like PostgreSQL.

## 7.1 Source-of-truth ownership

  -----------------------------------------------------------------------
  Data                                Authoritative system
  ----------------------------------- -----------------------------------
  Product catalogue                   Firestore

  Product variants                    Firestore

  Prices                              Firestore, validated server-side

  Inventory                           Firestore with transactional
                                      updates

  Customer profile                    Firestore

  Identity credentials                Firebase Authentication

  Cart                                Firestore or server-managed cart
                                      state

  Orders                              Firestore

  Payment provider state              Verified provider events mirrored
                                      into Firestore

  Shipment state                      Shipping provider events mirrored
                                      into Firestore

  Media                               Firebase Storage

  Search index                        Firestore-derived external index if
                                      needed

  Analytics                           GA4/Firebase Analytics and
                                      reporting pipeline
  -----------------------------------------------------------------------

Never store raw card data or payment secrets in Firestore.

## 7.2 Proposed Firestore collections

``` text
users/{uid}
  addresses/{addressId}
  wishlist/{itemId}
  recentlyViewed/{itemId}

products/{productId}
  variants/{variantId}

categories/{categoryId}
collections/{collectionId}
ingredients/{ingredientId}
skinTypes/{skinTypeId}
skinConcerns/{concernId}

carts/{cartId}
  items/{itemId}

orders/{orderId}
  items/{itemId}
  statusHistory/{eventId}

payments/{paymentId}
paymentEvents/{eventId}

inventory/{inventoryItemId}
inventoryLocations/{locationId}
inventoryMovements/{movementId}
inventoryReservations/{reservationId}

coupons/{couponId}
promotions/{promotionId}
bundles/{bundleId}

reviews/{reviewId}
reviewReports/{reportId}

articles/{articleId}
pages/{pageId}
faqs/{faqId}
redirects/{redirectId}

subscribers/{subscriberId}
notifications/{notificationId}

adminUsers/{uid}
auditLogs/{logId}

webhookEvents/{eventId}
idempotencyKeys/{key}
settings/{documentId}
```

Choose subcollections based on access patterns, retention and query
needs. Avoid duplicating large nested arrays into frequently updated
parent documents.

## 7.3 Product document schema

``` ts
type Product = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  sku?: string;
  gtin?: string;
  mpn?: string;

  categoryIds: string[];
  collectionIds: string[];

  shortDescription: string;
  description: string;

  status: "draft" | "active" | "archived";

  image: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };

  gallery: Array<{
    url: string;
    alt: string;
    type: "image" | "video";
    width?: number;
    height?: number;
    sortOrder: number;
  }>;

  ingredientIds: string[];
  skinTypeIds: string[];
  concernIds: string[];
  benefitIds: string[];

  usageInstructions: string[];
  warnings: string[];

  seo: {
    title: string;
    description: string;
    canonicalPath: string;
    noindex: boolean;
  };

  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt?: Timestamp;
};
```

Variant documents should contain SKU, size, price reference,
availability and variant-specific media where applicable. Do not place
sensitive stock operations in client-writable product documents.

## 7.4 Order document schema

``` ts
type Order = {
  id: string;
  orderNumber: string;
  customerUid?: string;
  guestEmail?: string;

  status:
    | "pending_payment"
    | "paid"
    | "confirmed"
    | "processing"
    | "packed"
    | "shipped"
    | "out_for_delivery"
    | "delivered"
    | "cancelled"
    | "refund_pending"
    | "partially_refunded"
    | "refunded"
    | "payment_failed";

  currency: "INR";

  totals: {
    subtotalPaise: number;
    discountPaise: number;
    shippingPaise: number;
    taxPaise: number;
    totalPaise: number;
  };

  shippingAddressSnapshot: {
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: "IN";
  };

  payment: {
    provider: string;
    providerOrderId?: string;
    providerPaymentId?: string;
    status: string;
  };

  shipment?: {
    provider?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    status?: string;
  };

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Store order item snapshots separately. Preserve product name, SKU,
variant, price, quantity, tax and discount at purchase time. Historical
orders must not change when a product record is edited.

## 7.5 Firestore query design

Document all queries:

-   Active products by category
-   Products by collection
-   Product by slug
-   Products by ingredient
-   Products by concern
-   Product variants
-   Customer orders by UID
-   Orders by status
-   Recent orders
-   Low-stock products
-   Inventory movement history
-   Coupons by code
-   Reviews by product
-   Published articles by date

Create required composite indexes in `firestore.indexes.json`. Do not
discover missing indexes only after deployment.

## 7.6 Firestore limitations and design controls

-   Firestore does not provide relational joins.
-   Queries must align with indexed fields.
-   Large arrays can cause document growth and update contention.
-   Documents have a maximum size.
-   High-write counters can become hotspots.
-   Transaction and batch limits must be respected.
-   Reads and writes have cost implications.
-   Full-text search requires a separate strategy.
-   Avoid unbounded subcollection reads.
-   Paginate large lists.
-   Use cursors rather than fetching entire collections.
-   Denormalize only when justified by read patterns.
-   Maintain a consistency strategy for duplicated summary fields.

## 7.7 Security rules

Default deny.

Rules must enforce:

-   Public users can read only published catalogue documents.
-   Customers can read and update only permitted fields in their own
    profiles.
-   Customers can read only their own orders.
-   Customers cannot set order status, payment status, totals or
    fulfilment status.
-   Customers cannot edit prices or inventory.
-   Admin access must be based on trusted claims/role records and
    verified server-side.
-   Sensitive operations must go through trusted server code.
-   Reviews must pass validation and moderation rules.
-   Storage uploads must enforce file type, size and ownership.

Do not rely on hiding admin buttons in the frontend.

Test rules using Firebase Emulator Suite. Include positive and negative
security tests.

## 7.8 Firestore order creation and inventory consistency

Use a trusted backend workflow:

1.  Client requests checkout.
2.  Server loads current product and variant data.
3.  Server validates publication status and availability.
4.  Server recalculates price, discounts, tax and shipping.
5.  Server reserves inventory transactionally.
6.  Server creates a pending order with immutable item snapshots.
7.  Server creates a payment order with the provider.
8.  Client completes provider checkout.
9.  Server verifies the provider signature.
10. Verified webhook confirms payment.
11. Order transitions to paid/confirmed.
12. Inventory reservation is committed.
13. Notifications are scheduled.
14. Failed or expired payment releases reservation idempotently.

Document reservation expiry and recovery logic.

## 7.9 Idempotency and webhook processing

Create a `webhookEvents` collection. For each provider event:

-   Verify signature before processing.
-   Store provider event ID.
-   Reject duplicate processing.
-   Record processing state.
-   Apply state transition transactionally where possible.
-   Retry transient failures safely.
-   Alert on permanently failed events.
-   Preserve raw payload only when appropriate, with access controls and
    retention rules.

Never rely only on the browser redirect to confirm payment.

------------------------------------------------------------------------

# 8. Firebase Authentication and Identity

Implement Firebase Authentication with approved methods.

Requirements:

-   Secure session handling
-   Server-side token/session verification
-   Account linking
-   Email verification where required
-   Password reset
-   Logout
-   Session expiry
-   Protected account routes
-   Role claims for admins
-   Account deletion workflow

Use Firebase Admin SDK only in trusted server environments. Never expose
service account credentials.

Avoid placing sensitive identity tokens in localStorage. Use an
appropriate secure session-cookie pattern where server-rendered
authenticated pages require it.

------------------------------------------------------------------------

# 9. Firebase Storage and Media Delivery

Use Firebase Storage for owned or licensed assets and customer uploads.

``` text
catalog/products/{productId}/
catalog/variants/{variantId}/
campaigns/{campaignId}/
editorial/{articleId}/
ingredients/{ingredientId}/
customers/{uid}/support/
```

Requirements:

-   Restrict upload MIME types.
-   Restrict file sizes.
-   Validate ownership.
-   Use controlled access for private files.
-   Keep public product media separate from private customer
    attachments.
-   Generate responsive image variants where appropriate.
-   Use CDN/image optimization strategy.
-   Store media metadata in Firestore.
-   Avoid storing binary data inside Firestore documents.

------------------------------------------------------------------------

# 10. Payment, Shipping and Commerce Integrations

## 10.1 Payment gateway

Use Razorpay or the business-approved provider.

Implement server-side order creation, payment signature verification,
webhook verification, idempotent processing, payment status history,
failed payment handling, refund initiation and refund reconciliation.

All secrets belong in server environment variables or managed secret
storage.

## 10.2 Shipping

Build a provider adapter interface. Support when credentials exist:

-   Pincode serviceability
-   Rate calculation
-   Shipment creation
-   AWB generation
-   Pickup request
-   Tracking sync
-   Delivery status
-   Cancellation
-   Return pickup

Do not show invented delivery dates or serviceability.

## 10.3 Taxes and invoices

Implement configurable tax logic with business/accounting approval.
Store amounts in paise. Keep a transaction snapshot of applied tax
rules. Invoice numbering and tax presentation must be validated for the
operating business and jurisdiction.

------------------------------------------------------------------------

# 11. SEO, AEO, Structured Data and Merchant Center

## 11.1 Technical SEO

Implement server-rendered indexable product and collection content,
dynamic metadata, canonical URLs, XML sitemap index, product sitemap,
collection sitemap, editorial sitemap, robots.txt, Open Graph, Twitter
metadata, breadcrumbs, internal linking, image alt text, correct HTTP
status codes, redirect management, noindex controls, pagination
strategy, crawlable navigation and Search Console verification.

Do not create indexable filter URL combinations indiscriminately.

## 11.2 Structured data

Implement valid JSON-LD:

-   Organization
-   WebSite
-   BreadcrumbList
-   Product
-   Offer
-   Article
-   Review and AggregateRating only when genuine and eligible

Product fields should reflect visible content and database truth: name,
description, image, brand, SKU, valid GTIN, applicable MPN, offers, INR
price, availability, seller and genuine rating data.

Do not invent ratings, review counts or availability.

## 11.3 Merchant Center feed

Build a dynamic feed from Firestore-backed catalogue data at:

`/api/feeds/google-shopping`

Support a currently accepted Merchant Center feed format.

Fields where applicable:

-   id
-   title
-   description
-   link
-   image_link
-   additional_image_link
-   availability
-   price
-   sale_price
-   brand
-   gtin
-   mpn
-   identifier_exists
-   condition
-   product_type
-   google_product_category
-   shipping
-   item_group_id
-   color
-   size
-   material
-   age_group
-   gender

Implement scheduled refresh, feed validation, missing-field diagnostics,
broken-image diagnostics, price mismatch checks, availability mismatch
checks, landing-page status checks and variant grouping.

Structured data does not replace Merchant Center feed setup.

## 11.4 Content architecture

Create useful, original pages for actual search demand:

-   Ingredient guides
-   Skin concern guides
-   Routine guides
-   Product comparisons
-   Usage instructions
-   Skincare education
-   Editorial articles

Each page needs a defined audience, search intent, unique purpose,
internal links and editorial review. Do not create doorway pages or
mass-produce thin AI content.

## 11.5 Brand and celebrity search policy

Use brand, founder or celebrity terms only when content is accurate,
relevant and authorized. Do not imply endorsement, create fake founder
quotes, fabricate partnerships or use celebrity names to attract
unrelated product traffic.

## 11.6 Ranking expectations

No agent can guarantee position #1. The deliverable is a technically
sound, indexable, useful site with a measured SEO programme. Rankings
depend on competition, authority, content quality, brand demand, links,
user satisfaction and time.

------------------------------------------------------------------------

# 12. Analytics and Conversion Tracking

Integrate GA4, Google Tag Manager, Search Console, Merchant Center,
Firebase Analytics and Meta Pixel if approved.

Track:

-   `page_view`
-   `view_item_list`
-   `select_item`
-   `view_item`
-   `search`
-   `add_to_wishlist`
-   `add_to_cart`
-   `remove_from_cart`
-   `view_cart`
-   `begin_checkout`
-   `add_shipping_info`
-   `add_payment_info`
-   `purchase`
-   `refund`
-   `sign_up`
-   `login`

Each event needs a documented schema. Purchase events require a verified
transaction ID and must be deduplicated across client/server
integrations. Respect consent and applicable privacy requirements.

------------------------------------------------------------------------

# 13. Performance and Core Web Vitals

Targets:

-   LCP \<= 2.5 seconds
-   INP \<= 200 ms
-   CLS \<= 0.1

Implement responsive AVIF/WebP images, correct dimensions, priority only
for actual LCP images, lazy loading below the fold, video poster images,
deferred video loading, font subsetting, minimal font weights, dynamic
imports, Server Components, bundle analysis, Firestore query pagination,
caching, reduced hydration and third-party script control.

Test mobile on constrained CPU and network profiles. Do not sacrifice
usability for a synthetic Lighthouse score.

------------------------------------------------------------------------

# 14. Accessibility

Target WCAG 2.2 AA where practical.

Requirements:

-   Semantic HTML
-   Keyboard navigation
-   Visible focus
-   Accessible dialogs
-   Correct labels
-   Accessible error messages
-   Sufficient contrast
-   Screen-reader announcements for cart updates
-   Reduced-motion support
-   No hover-only functionality
-   Touch targets
-   Captions/transcripts for meaningful video content
-   Product image alt text
-   Accessible form validation

Motion and 3D must never be the only way to understand information.

------------------------------------------------------------------------

# 15. Security and Privacy

Implement default-deny Firestore rules, server-side authorization, admin
role verification, input validation, rate limiting, secure cookies, CSRF
protection where applicable, XSS protection, webhook signature
verification, payment signature verification, file upload validation,
audit logs, secret management, dependency scanning, backup strategy and
retention/deletion workflows.

Never expose Firebase service account keys, payment secrets, private API
tokens, admin credentials or customer private information.

Create a threat model and document privileged operations.

------------------------------------------------------------------------

# 16. Quality Assurance and Testing

## 16.1 Unit tests

Test price calculation, discount calculation, tax calculation, coupon
rules, inventory reservation, order state transitions, variant
selection, schema validation and SEO metadata generation.

## 16.2 Integration tests

Test Firestore repositories, Firebase Authentication, security rules,
Storage rules, payment creation, webhook processing, shipping adapter,
cart persistence, order creation and inventory release.

Use Firebase Emulator Suite for Firestore, Authentication and Functions
tests.

## 16.3 End-to-end tests

Use Playwright.

Test:

1.  Homepage loads.
2.  Navigation works.
3.  Mega menus work.
4.  Search works.
5.  Collection filters work.
6.  Sorting works.
7.  Product page loads.
8.  Gallery works.
9.  Variants work.
10. Add to cart works.
11. Cart persists.
12. Coupon validation works.
13. Checkout validation works.
14. Payment success is verified server-side.
15. Payment failure is handled.
16. Duplicate webhook is idempotent.
17. Order confirmation works.
18. Account order history works.
19. Admin authorization works.
20. Product management works.
21. Inventory updates work.
22. Merchant feed is valid.
23. Sitemap is valid.
24. Mobile layouts work.
25. Reduced-motion mode works.

## 16.4 Visual QA

Capture screenshots for all key page types at desktop and mobile sizes.
Compare spacing, image crop, typography, hierarchy and interactions
against the approved design specification. Do not accept a page merely
because it compiles.

------------------------------------------------------------------------

# 17. Deployment and Operations

## 17.1 Environments

Maintain local development, staging and production. Never use production
customer data in local development.

## 17.2 Firebase projects

Use separate Firebase projects or properly isolated environments for
staging and production.

Configure Authentication providers, Firestore, Storage, App Check,
Functions, indexes, security rules and monitoring.

## 17.3 Environment variables

Create `.env.example` with variable names and descriptions, never real
secrets.

Document Firebase public configuration, Firebase Admin configuration
approach, payment public key, payment secret handling, webhook secret,
shipping credentials, analytics IDs, search provider credentials if used
and site URL.

## 17.4 Deployment

Deploy only after authorization and production checks.

Verify DNS, HTTPS, canonical domain, redirects, metadata, sitemap,
robots.txt, Firebase rules, payment callbacks, webhooks,
email/notification flows, admin access, backups and monitoring.

Do not overwrite an existing live website without explicit approval and
rollback planning.

------------------------------------------------------------------------

# 18. Delivery Plan and Milestones

## Milestone 0: Authorization and access

-   Confirm brand and domain rights.
-   Confirm asset rights.
-   Confirm business and payment accounts.
-   Confirm hosting and Firebase project ownership.

## Milestone 1: Reference research

-   Route inventory.
-   Design audit.
-   Product catalogue audit.
-   Asset inventory.
-   Mobile audit.
-   Functional inventory.

## Milestone 2: Product and technical specification

-   PRD finalized.
-   TRD finalized.
-   UI design specification.
-   Motion bible.
-   Firestore schema.
-   Security rules plan.
-   SEO plan.

## Milestone 3: Foundation

-   Next.js project.
-   TypeScript.
-   Design tokens.
-   Component system.
-   Firebase setup.
-   Firestore repositories.
-   Auth and role model.
-   CI and testing.

## Milestone 4: Storefront

-   Header and navigation.
-   Homepage.
-   Collections.
-   Product pages.
-   Ingredient and concern discovery.
-   Search.

## Milestone 5: Motion and visual polish

-   GSAP architecture.
-   ScrollTrigger storytelling.
-   Product motion.
-   3D scenes where justified.
-   Mobile motion fallbacks.

## Milestone 6: Commerce

-   Cart.
-   Checkout.
-   Payment.
-   Orders.
-   Inventory.
-   Shipping.
-   Notifications.

## Milestone 7: Admin

-   Dashboard.
-   Product management.
-   Inventory.
-   Orders.
-   CMS.
-   SEO.
-   Merchant feed diagnostics.

## Milestone 8: Growth infrastructure

-   SEO.
-   Structured data.
-   Merchant feed.
-   Analytics.
-   Conversion tracking.
-   Content architecture.

## Milestone 9: QA and launch

-   Security tests.
-   Functional tests.
-   Responsive tests.
-   Performance tests.
-   Payment tests.
-   Production deployment.
-   Post-launch monitoring.

Every milestone must have a written acceptance report.

------------------------------------------------------------------------

# 19. Acceptance Criteria

## Product

-   All authorized products are represented.
-   Product facts are verified.
-   Variants and pricing work.
-   Product pages are unique and indexable.
-   Images and media load correctly.

## UX

-   All key routes work.
-   Desktop and mobile navigation work.
-   Search and filters work.
-   Cart and checkout work.
-   Accessible states exist.
-   No broken CTAs.

## Motion

-   GSAP timelines work.
-   ScrollTriggers are cleaned up.
-   No severe scroll jumps.
-   Reduced motion works.
-   3D has a fallback.
-   Mobile performance is acceptable.

## Firebase

-   Authentication works.
-   Firestore rules are tested.
-   Admin access is protected.
-   Orders are server-authoritative.
-   Payment webhooks are verified.
-   Duplicate events are idempotent.
-   Storage access is controlled.

## SEO

-   Unique metadata exists.
-   Canonicals are correct.
-   Sitemap works.
-   robots.txt works.
-   Product schema validates.
-   Merchant feed validates.
-   No misleading structured data.

## Performance

-   Core Web Vitals are measured.
-   No unnecessary blocking media.
-   No major layout shift.
-   No excessive client-side JavaScript.

## Operations

-   Admin workflows work.
-   Order status history exists.
-   Refund and cancellation processes are documented.
-   Backups and monitoring are configured.
-   Production secrets are protected.

------------------------------------------------------------------------

# 20. Mandatory Documentation Deliverables

Create and maintain:

``` text
docs/
  00-EXECUTIVE-SUMMARY.md
  01-PRD.md
  02-TRD.md
  03-REFERENCE-AUDIT.md
  04-ROUTE-INVENTORY.md
  05-UI-DESIGN-SPECIFICATION.md
  06-DESIGN-SYSTEM.md
  07-MOTION-BIBLE.md
  08-3D-INTERACTION-SPECIFICATION.md
  09-FIRESTORE-DATA-MODEL.md
  10-FIRESTORE-SECURITY-RULES.md
  11-API-CONTRACTS.md
  12-COMMERCE-FLOWS.md
  13-SEO-STRATEGY.md
  14-MERCHANT-CENTER.md
  15-ANALYTICS-PLAN.md
  16-ACCESSIBILITY.md
  17-SECURITY-THREAT-MODEL.md
  18-QA-TEST-PLAN.md
  19-DEPLOYMENT-RUNBOOK.md
  20-OPERATIONS-RUNBOOK.md
  21-ASSET-LICENSING-REGISTER.md
  22-OPEN-ISSUES-AND-DEPENDENCIES.md
```

Each document must describe implemented reality, not aspirational
claims. Update documentation when implementation decisions change.

------------------------------------------------------------------------

# 21. Autonomous Agent Operating Instructions

Work independently, but do not make irreversible external changes
without approval.

At the start:

1.  Inspect the existing repository.
2.  Inspect package scripts and dependencies.
3.  Identify existing implementation and preserve working features.
4.  Audit the reference.
5.  Produce the documentation deliverables.
6.  Identify blockers and external credentials.

During execution:

-   Implement in small, testable milestones.
-   Run type checks.
-   Run lint.
-   Run tests.
-   Inspect browser output.
-   Fix issues before moving on.
-   Maintain a changelog.
-   Do not silently skip requirements.
-   Do not replace missing integrations with mock functionality.
-   Do not claim a task is complete without evidence.

If a required service or credential is unavailable, implement the
integration boundary and clearly report the dependency.

Do not guarantee Google rankings, fabricate product data, fabricate
testimonials, fabricate clinical claims, fake payment success, use
unauthorized assets, publish misleading brand affiliation, expose
secrets or deploy without authorization.

## Final instruction

Build the complete platform, not merely the design.

The target is an exceptionally polished, highly animated, responsive,
accessible, high-performance custom Next.js skincare commerce
application with Firestore-backed commerce data, a complete admin
system, reliable payments and order management, strong technical SEO and
verified production behaviour.

Start with authorization, reference research, product and asset
inventory. Produce the PRD, TRD, UI specification, motion bible and
Firestore model. Then implement and test the system milestone by
milestone. Do not stop after the planning documents or homepage.
