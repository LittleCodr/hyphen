# Remaining Authorization & Operational Dependencies

1. **Commercial Launch Authorization (`shophyphen.in`)**:
   - Real HYPHEN product records, product imagery, wordmark, favicon, hero campaign banners, and Kriti Sanon campaign imagery have been synced locally for workspace development per explicit user instruction.
   - Before deploying publicly to `https://shophyphen.in/` or any commercial host, confirm written rights clearance from HYPHEN (Pep Technologies Pvt. Ltd.) and Kriti Sanon's rights representatives, as `shophyphen.in` currently returns HTTP `404`.
2. **GTIN / Barcode Data & Verified Reviews**:
   - Official EAN/GTIN-13 barcodes are not exposed in public storefront JSON and must be supplied for full Google Merchant Center identifier matching.
   - Genuine customer reviews (`SEED_REVIEWS = []`) await an authorized Judge.me export.
3. **Firebase & Payment Credentials**:
   - Populate `.env.local` (from `.env.example`) with live `NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_ADMIN_*`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
4. **Java Runtime for Firebase Local Emulator Suite**:
   - OpenJDK is not installed on the current host.
