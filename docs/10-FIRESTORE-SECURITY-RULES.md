# 10 — Firestore & Storage Security Rules

See [firestore.rules](file:///Users/mayank/hyphen/firestore.rules) and [storage.rules](file:///Users/mayank/hyphen/storage.rules).

## Core Principles
1. **Default Deny**: All collections deny read/write unless explicitly permitted.
2. **Public Read-Only Catalogue**: `products`, `variants`, `categories`, `collections`, `ingredients`, `skinConcerns`, `articles`, `faqs` are readable only when `status == "active"` (or `"published"`).
3. **Customer Isolation**: `users/{uid}` and subcollections (`addresses`, `wishlist`) are readable/writable only by `request.auth.uid == uid`.
4. **Server-Authoritative Commerce**: `orders`, `payments`, `inventory`, `inventoryReservations`, `webhookEvents`, `auditLogs`, `coupons` cannot be written by clients. Customers can only read their own `orders` (`resource.data.customerUid == request.auth.uid`).
5. **Admin Verification**: Admin writes require `request.auth.token.admin == true` or verified `adminUsers/{uid}` record, and privileged mutations go through Next.js server routes using Firebase Admin SDK.
6. **Storage**: Public product/editorial media is read-only publicly and writable only by admins; customer support attachments are scoped to `customers/{uid}/support/` with MIME (`image/*`) and size (`<= 5MB`) limits.
