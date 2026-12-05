# 09 — Firestore Data Model

## Collections
- `products/{productId}` & `products/{productId}/variants/{variantId}`
- `categories/{categoryId}`, `collections/{collectionId}`, `ingredients/{ingredientId}`, `skinConcerns/{concernId}`
- `carts/{cartId}` & `carts/{cartId}/items/{itemId}`
- `orders/{orderId}` & `orders/{orderId}/items/{itemId}` & `orders/{orderId}/statusHistory/{eventId}`
- `payments/{paymentId}`, `paymentEvents/{eventId}`, `webhookEvents/{eventId}`
- `inventory/{variantId}`, `inventoryMovements/{movementId}`, `inventoryReservations/{reservationId}`
- `coupons/{couponId}`, `reviews/{reviewId}`, `articles/{articleId}`, `faqs/{faqId}`, `subscribers/{subscriberId}`, `redirects/{redirectId}`
- `users/{uid}`, `users/{uid}/addresses/{addressId}`, `users/{uid}/wishlist/{itemId}`
- `adminUsers/{uid}`, `auditLogs/{logId}`, `settings/{docId}`

## Monetary & Timestamp Standards
- All currency values stored as integer **paise** (`INR * 100`) to eliminate floating-point drift.
- Order items are immutable snapshots (name, SKU, variant label, unitPricePaise, quantity, taxPaise).
- Composite indexes defined in `firestore.indexes.json` for active products by category, collection, ingredient, concern, reviews by product/status, and orders by customer/status/createdAt.
