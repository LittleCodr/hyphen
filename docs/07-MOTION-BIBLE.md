# 07 — Motion Bible (GSAP 3 + ScrollTrigger + Lenis)

## Architecture
- `src/lib/motion/gsap.ts`: Central GSAP + ScrollTrigger registration (`gsap.registerPlugin(ScrollTrigger)`), client-safe guard.
- `src/lib/motion/timings.ts`: `instant` (0.12s), `micro` (0.2s), `fast` (0.35s), `standard` (0.55s), `slow` (0.85s), `cinematic` (1.15s).
- `src/lib/motion/easings.ts`: `uiOut` (`power2.out`), `editorialReveal` (`power3.out`), `productSettle` (`expo.out`), `drawerSlide` (`power4.out`).
- `src/lib/motion/reduced-motion.ts`: Respects `window.matchMedia('(prefers-reduced-motion: reduce)')` — disables scroll pinning, parallax, and Lenis smoothing; falls back to instant state.
- `src/hooks/useGsapContext.ts` & `src/hooks/useScrollTrigger.ts`: Automatic `gsap.context()` revert on unmount.

## Key Motion Choreography
1. **Hero**: Immediate first-frame visibility (no opacity:0 flash on SSR), subtle staggered headline/CTA settle, and gentle parallax on hero visual.
2. **Navigation & Mega Menu**: Smooth height/opacity reveal with staggered category columns; keyboard Escape and focus-trap support.
3. **ScrollTrigger Ingredient Storytelling**: Pinned/scrubbed ingredient spotlight on desktop (`>= 1024px`), clean stacked cards on mobile and reduced-motion.
4. **Product Cards & Gallery**: Crisp crossfade on gallery thumbnails, zero layout shift on variant switch, tactile micro-feedback on Add-to-Cart.
