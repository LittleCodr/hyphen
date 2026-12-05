# 16 — Accessibility (WCAG 2.2 AA)

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), skip-to-content link, single `<h1>` per page.
- Keyboard-navigable Mega Menu, Search Dialog, Cart Drawer, and Modals with focus trapping and `Escape` dismissal.
- `aria-live="polite"` region announcing cart additions, quantity updates, and coupon feedback.
- `prefers-reduced-motion: reduce` disables GSAP scroll-pinning, parallax, and Lenis smooth scroll.
- Minimum 44x44px touch targets on mobile controls and >= 4.5:1 contrast on `#121212` / `#FFFFFF` surfaces.
