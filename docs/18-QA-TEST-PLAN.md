# 18 — QA & Test Plan

- **Unit Tests (Vitest)**: Pricing & GST calculation, coupon evaluation, inventory reservation/release, order state machine transitions, Zod schemas, SEO JSON-LD & Merchant feed generation.
- **E2E & Responsive Visual QA (Playwright)**:
  - Homepage, Mega Menu, Mobile Drawer, Search, Collection Filters & Sort
  - PDP Gallery, 3D toggle fallback, Variant switch, Add to Cart, Persistent Cart, Coupon validation
  - Checkout validation, Server-verified test payment flow, Order confirmation
  - Admin login/access control, Product & Inventory management, Sitemap & Merchant feed XML validity
  - Responsive widths (320px, 390px, 768px, 1280px, 1440px) with zero horizontal overflow and zero console errors.
