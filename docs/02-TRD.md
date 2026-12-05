# 02 — Technical Requirements Document (TRD)

## 1. Technology Stack
- **Framework**: Next.js 15+ (App Router), React 19, TypeScript (strict mode)
- **Styling**: Tailwind CSS + CSS Custom Properties (`styles/tokens.css`)
- **Motion & 3D**: GSAP 3 (`ScrollTrigger`), Lenis smooth scroll, Three.js / `@react-three/fiber` + `@react-three/drei` (lazy-loaded with static fallback)
- **Validation & Forms**: Zod, React Hook Form
- **Database & Auth**: Firebase Authentication, Cloud Firestore, Firebase Storage, Firebase Admin SDK (server-only)
- **Payments**: Razorpay API + HMAC-SHA256 signature & webhook verification (with clean adapter boundary for test/sandbox mode when keys are absent)
- **Testing**: Vitest (unit/integration), Playwright (E2E & responsive visual QA)

## 2. Layered Architecture
1. **Presentation (`app/`, `components/`)**: Server Components for indexable catalogue/editorial routes; Client Components for interactive cart, filters, 3D, GSAP motion, and admin forms.
2. **Application Services (`lib/commerce/`, `lib/auth/`)**: Cart merge, checkout validation, order state machine, coupon evaluation, search indexing.
3. **Domain Rules (`lib/pricing/`, `lib/inventory/`, `lib/validation/`)**: Integer paise arithmetic, GST calculation, inventory reservation & release rules, Zod schemas.
4. **Data Access (`lib/firestore/`)**: Typed repositories for products, variants, categories, collections, ingredients, concerns, orders, carts, reviews, coupons, articles, audit logs.
5. **Integration Adapters (`lib/payments/`, `lib/shipping/`, `lib/seo/`, `lib/analytics/`)**: Razorpay adapter, shipping/pincode serviceability adapter, JSON-LD & Merchant feed generators, GA4 event dispatcher.

## 3. Rendering & Caching Strategy
- Public catalogue pages (`/`, `/shop`, `/collections/[slug]`, `/products/[slug]`, `/ingredients/[slug]`, `/concerns/[slug]`, `/editorial/[slug]`) use Server Components with ISR/revalidation and explicit cache invalidation on admin mutations.
- Personalized/transactional routes (`/cart`, `/checkout`, `/account`, `/orders`, `/admin`) use dynamic rendering (`force-dynamic`) and are never publicly cached.
