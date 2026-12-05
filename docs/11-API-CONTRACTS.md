# 11 — API Contracts

- `GET /api/health`: Returns `{ status: "ok", mode: "firestore" | "local-fallback", timestamp }`.
- `GET /api/search?q=&category=&concern=&ingredient=&sort=`: Structured product & editorial search.
- `GET / POST / PATCH / DELETE /api/cart`: Guest/authenticated cart management with server-side price lookup and coupon preview.
- `POST /api/coupons/validate`: Validates coupon code against subtotal, expiry, and usage limits.
- `POST /api/checkout`: Validates cart items, reserves inventory, computes authoritative totals (subtotal, discount, shipping, 18% GST included/calculated), creates `pending_payment` order, and creates Razorpay order.
- `POST /api/payments/verify`: Verifies `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` via HMAC-SHA256, transitions order to `paid` -> `confirmed`, commits inventory reservation.
- `POST /api/webhooks/razorpay`: Verifies `x-razorpay-signature`, checks `webhookEvents/{eventId}` for idempotency, updates order & payment state transactionally.
- `GET /api/shipping/serviceability?pincode=`: Validates 6-digit Indian pincode and returns shipping rate/ETA via shipping adapter.
- `POST /api/reviews`: Authenticated, purchase-verified review submission (enters `pending` moderation queue).
- `GET /api/feeds/google-shopping`: Generates Google Merchant Center RSS 2.0 XML feed from active products.
- `GET / POST / PATCH / DELETE /api/admin/*`: Role-verified admin endpoints for products, inventory, orders, coupons, reviews, CMS, SEO, and audit logs.
