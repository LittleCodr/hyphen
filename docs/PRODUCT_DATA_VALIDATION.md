# Product Data Validation Report

Executed via `npx tsx scripts/validate-products.ts` (`research/validation-report.json`):
- **Total Products Validated**: 68
- **Total Variants Validated**: 68
- **Critical Errors**: 0 (`DUPLICATE_SLUG`: 0, `MISSING_VARIANTS`: 0, `INVALID_PRICE`: 0, `INVALID_DISCOUNT`: 0)
- **Warnings**: 69 (68 `AUTHORIZED_LOCAL_IMAGE_MISSING` pending rights clearance + 1 `DUPLICATE_SKU` notice where two official reference listings share an underlying SKU).

## Unexposed Fields Documented
- `gtin` / `ean`: Not exposed in public Shopify `/products.json`; flagged for merchant supply before production Google Merchant Center submission.
- `reviews` / `ratingAverage`: Judge.me widgets load client-side and are excluded until authorized data export; `reviewCount` defaults to `0`.
