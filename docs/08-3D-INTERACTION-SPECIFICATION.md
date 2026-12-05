# 08 — 3D Interaction Specification

## Justified 3D Use Case
Interactive 3D **Skincare Bottle / Dropper & Cream Jar Turntable** (`src/components/three/ProductBottle3D.tsx`) on the Homepage Innovation Spotlight and Product Detail Pages (toggleable 3D view alongside the 2D gallery).

## Performance & Resilience Controls
- **Lazy-loaded**: Dynamically imported (`next/dynamic` with `ssr: false`) only when the user clicks "3D View" or scrolls near the spotlight.
- **Static Fallback**: High-resolution 2D studio render displayed immediately; if WebGL is unavailable or `prefers-reduced-motion` is active, 3D stays off or static.
- **Resource Caps**: `dpr={[1, 1.5]}`, low-poly procedural PBR geometry (glass dropper bottle / frosted jar with metallic collar & custom label texture), `frameloop="demand"` or paused via `IntersectionObserver` when off-screen, explicit `dispose()` on unmount.
- **Zero Purchase Dependency**: Users can inspect all product photos, variants, and complete purchases without loading WebGL.
