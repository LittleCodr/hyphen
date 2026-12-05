# 17 — Security Threat Model

- **Client Price/Discount Tampering**: Mitigated by server-side price, coupon, tax, and shipping recalculation in `/api/checkout`.
- **Payment Spoofing**: Mitigated by HMAC-SHA256 verification of Razorpay signature and webhook `x-razorpay-signature` + idempotent `webhookEvents` deduplication.
- **Privilege Escalation**: Mitigated by default-deny `firestore.rules`, server-side Firebase Admin token verification, and `admin` role claim checks on all `/api/admin/*` routes.
- **Inventory Overselling**: Mitigated by transactional inventory reservation (`inventoryReservations`) during checkout.
- **Secret Exposure**: All private keys (`FIREBASE_ADMIN_PRIVATE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) remain server-only.
