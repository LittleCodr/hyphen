# 20 — Operations Runbook

- **Order Fulfilment**: Operators review `confirmed` orders in `/admin/orders`, update status (`processing` -> `packed` -> `shipped` -> `delivered`), and attach tracking numbers.
- **Inventory Management**: Low-stock items (`available <= 10`) surface in `/admin/dashboard` and `/admin/inventory`. Stock adjustments record immutable `inventoryMovements`.
- **Refunds & Cancellations**: Initiated via `/admin/orders` with reason logged to `auditLogs` and order `statusHistory`.
- **Merchant Feed Monitoring**: Check `/admin/merchant` weekly for missing GTIN/image/price diagnostics.
