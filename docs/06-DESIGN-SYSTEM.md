# 06 — Design System & Tokens

All tokens live in `src/styles/tokens.css` as CSS custom properties and are mapped into Tailwind CSS.

## Colour Tokens
- `--color-bg-primary`: `#ffffff`
- `--color-bg-secondary`: `#f3f3f3`
- `--color-bg-clinical`: `#eef2f5`
- `--color-bg-warm`: `#f6f1eb`
- `--color-ink-primary`: `#121212`
- `--color-ink-secondary`: `#4a4a4a`
- `--color-ink-muted`: `#6e6e6e`
- `--color-accent-slate`: `#7c8d97`
- `--color-border-subtle`: `rgba(18, 18, 18, 0.1)`
- `--color-status-success`: `#1f6f4a`
- `--color-status-warning`: `#b45309`
- `--color-status-error`: `#b91c1c`

## Typography
- `--font-display`: `'Lexend Exa', system-ui, sans-serif` (tracked uppercase/editorial headings)
- `--font-body`: `'Poppins', system-ui, sans-serif` (clean geometric body & UI)
- Fluid type scale using `clamp()`:
  - `--text-hero`: `clamp(2.25rem, 4.5vw, 4.25rem)`
  - `--text-h1`: `clamp(1.75rem, 3vw, 2.75rem)`
  - `--text-h2`: `clamp(1.375rem, 2.2vw, 2rem)`
  - `--text-body`: `clamp(0.9375rem, 1vw, 1rem)`

## Spacing, Radii & Z-Index
- `--radius-none`: `0px` | `--radius-sm`: `4px` | `--radius-md`: `8px` | `--radius-pill`: `9999px`
- `--z-header`: `40` | `--z-megamenu`: `45` | `--z-drawer`: `60` | `--z-modal`: `70` | `--z-toast`: `80`
