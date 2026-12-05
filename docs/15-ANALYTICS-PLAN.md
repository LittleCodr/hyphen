# 15 — Analytics Plan

Centralized event dispatcher (`src/lib/analytics/events.ts`) supporting GA4 (`gtag`), Google Tag Manager (`dataLayer`), and server-side purchase deduplication via `transaction_id`.
- **Tracked Events**: `page_view`, `view_item_list`, `select_item`, `view_item`, `search`, `add_to_wishlist`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase`, `refund`, `sign_up`, `login`.
- **Consent**: Respects user consent preferences stored in first-party cookie before firing marketing pixels.
