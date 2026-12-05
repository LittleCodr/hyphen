# 12 — Commerce Flows & Order State Machine

## Order State Machine
Allowed transitions:
- `pending_payment` -> `payment_processing` | `paid` | `payment_failed` | `cancelled`
- `payment_processing` -> `paid` | `payment_failed` | `cancelled`
- `paid` -> `confirmed` | `refund_pending` | `cancelled`
- `confirmed` -> `processing` | `cancelled` | `refund_pending`
- `processing` -> `packed` | `cancelled` | `refund_pending`
- `packed` -> `shipped`
- `shipped` -> `out_for_delivery` | `delivered`
- `out_for_delivery` -> `delivered`
- `delivered` -> `refund_pending`
- `refund_pending` -> `partially_refunded` | `refunded`

Every transition appends an immutable record to `orders/{orderId}/statusHistory` with `{ from, to, actor, source, reason, timestamp }`.

## Inventory Reservation & Expiry
- Checkout reserves `quantity` in `inventoryReservations/{reservationId}` with `expiresAt` (+15 minutes).
- Payment confirmation commits reservation (decrements `onHand`, releases `reserved`).
- Payment failure, cancellation, or expired reservation releases `reserved` idempotently.
