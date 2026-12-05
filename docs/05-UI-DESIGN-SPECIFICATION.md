# 05 — UI Design Specification

## Art Direction
Clinical, editorial, science-backed Indian skincare storefront inspired by `letshyphen.com`.
- **Visual Hierarchy**: High-contrast `#121212` ink on `#FFFFFF` and `#F3F3F3` studio surfaces, accented by `#7C8D97` slate-blue and subtle clinical botanical/serum tones (`#E9EFEA`, `#F6F1EB`, `#EEF2F5`).
- **Grid**: 12-column desktop grid (`max-width: 1440px`, `32px` gutter), 8-column tablet (`24px` gutter), 4-column mobile (`16px` gutter).
- **Responsive Breakpoints Tested**: 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920px.
- **Mobile-First Rules**: No hover-only actions; sticky bottom purchase bar on PDP with `env(safe-area-inset-bottom)`; full-height mobile navigation drawer; single-tap variant pills.
