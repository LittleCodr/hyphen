# 03 — Reference Audit (`https://letshyphen.com/`)

## 1. Audit Summary
Inspected `https://letshyphen.com/` via `robots.txt`, `sitemap.xml`, `/products.json`, `/collections.json`, and homepage HTML/CSS extraction on 2026-12-05.
- `robots.txt` explicitly welcomes AI crawlers for public catalog, blog, and page content while disallowing `/admin` and `/cart/`.
- **Catalogue Size**: 68 active public products across 121 collections (core categories: Face Serum, Sunscreen, Moisturizer, Cleanser, Face Mask, Lip Balm, Body Care, Dewy Prep, Combos/Gift Kits).
- **Price Range**: INR 299 – INR 1,497 (single products INR 299–799; combos/kits INR 687–1,422 with compare-at prices).

## 2. Design System Extracted
- **Palette**:
  - Background Primary: `#FFFFFF` (`rgb(255, 255, 255)`)
  - Background Secondary: `#F3F3F3` (`rgb(243, 243, 243)`)
  - Ink / Primary Text / Solid Button: `#121212` (`rgb(18, 18, 18)`)
  - Muted Slate Accent: `#7C8D97` (`rgb(124, 141, 151)`)
- **Typography**:
  - Display / Headings: `Lexend Exa` (Regular / SemiBold / Light) — wide geometric sans-serif with clinical authority.
  - Body / UI: `Poppins` (Light / Regular / Medium) — clean, legible geometric sans.
- **Layout & Cards**:
  - Crisp 0px–4px radii on editorial blocks, left-aligned product cards, clean white/off-white product photography contrast, minimal border opacity (`0.1`).

## 3. Navigation & Information Architecture
- **Announcement Bar**: Top promotional strip (free shipping threshold / combo offers).
- **Header Mega Menu**:
  - Categories: Face Serum, Sunscreen, Face Moisturizer, Face Cleanser, Face Mask, Lip Balms, Body Care
  - Concerns: Dark Spots & Pigmentation, Dry to Very Dry Skin, Aging & Skin Support, Sensitive Skin, Oily & Acne Prone Skin
  - Routines & Combos: Hydration Duo, Juicy Lips Trio, AM/PM Glow Essentials, Day/Night Care Routines
  - Education & Brand: Skin School (`/editorial`), About Us (`/about`)
- **Homepage Flow**:
  1. Announcement Bar + Sticky Header
  2. Full-bleed Hero Campaign Banner
  3. Category / Routine Quick-Nav Strip
  4. Bestsellers & New Launches Product Carousel/Grid
  5. Shop by Skin Concern (interactive cards)
  6. Key Active Ingredients Storytelling (Scroll-linked)
  7. Featured Routine Bundles / Combos
  8. Clinical Transparency & Brand Philosophy
  9. Skin School / Editorial Highlights
  10. Newsletter & Structured Footer

## 4. Authorization & Asset Governance Note
Per the project specification, `letshyphen.com` brand marks, founder imagery, and CDN product photos are NOT hotlinked or copied. All imagery in this repository is original/locally generated in `public/assets/` until official brand assets are provided.
