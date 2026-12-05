# 14 — Google Merchant Center Feed

- **Endpoint**: `/api/feeds/google-shopping` (RSS 2.0 XML with `g:` namespace).
- **Mapped Fields**: `g:id` (variant SKU), `g:item_group_id` (product ID), `g:title`, `g:description`, `g:link`, `g:image_link`, `g:additional_image_link`, `g:availability` (`in_stock` / `out_of_stock`), `g:price` (`XXX.XX INR`), `g:sale_price` (when `compareAtPricePaise > pricePaise`), `g:brand`, `g:gtin`, `g:mpn`, `g:identifier_exists`, `g:condition` (`new`), `g:product_type`, `g:google_product_category` (`Health & Beauty > Personal Care > Cosmetics > Skin Care`), `g:size`.
- **Diagnostics (`/admin/merchant`)**: Automated validation checks for missing GTIN/MPN, missing images, invalid prices, and landing-page slug availability.
