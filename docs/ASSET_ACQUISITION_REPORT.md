# Asset Acquisition Report

## Pipeline Results
- **Discovered Product Media Assets**: **587** image references catalogued across **68** real HYPHEN products in `research/asset-manifest.json`.
- **Discovered Brand, Campaign, Kriti Sanon & Category Assets**: **19** assets catalogued in `research/brand-assets.json`.
- **Local Assets Synced (`scripts/download-authorized-assets.ts`)**: **606 / 606** downloaded cleanly into `public/assets/` (`0` failed, `0` hotlinked third-party CDN URLs in production components).
- **Favicon**: Official `favicon.svg` synced to `src/app/icon.svg` and `public/assets/brand/favicon/favicon.svg`.
- **Wordmark**: Official `LOGO_desktop_1_2.svg` synced to `public/assets/brand/logo/wordmark.svg` and rendered in `SiteHeader` and `Footer`.

## Directory Architecture
`public/assets/` contains:
- `brand/logo/wordmark.svg`, `brand/favicon/favicon.svg`, `brand/identity/og-image.jpg`, `brand/identity/mega-menu-banner.jpg`
- `campaigns/hero/` (`desktop.jpg`, `mobile.jpg`, `happier-skin-desktop.webp`, `happier-skin-mobile.webp`, `skin-quenching-desktop.webp`)
- `founders/authorized-brand-imagery/` (`kriti-sanon-campaign-desktop.webp`, `kriti-sanon-campaign-mobile.webp`)
- `categories/` (`serums/`, `sunscreens/`, `moisturizers/`, `cleansers/`, `lip-care/`, `masks-toners/`, `body-care/`, `new-launch/`)
- `products/<slug>/` (`main.*` and `gallery/*` across all 68 products)
