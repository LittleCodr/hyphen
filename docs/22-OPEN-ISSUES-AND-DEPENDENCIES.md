# 22 — Open Issues, Blockers & External Dependencies

1. **Brand & Domain Authorization**: Written authorization from the HYPHEN rights holder and confirmation of `shophyphen.in` domain rights are required before public launch.
2. **Firebase Project Credentials**: `.env.local` requires live `NEXT_PUBLIC_FIREBASE_*` and `FIREBASE_ADMIN_*` credentials to connect to a live Firebase project. Until provided, the application runs cleanly against a deterministic local/in-memory repository adapter for development & testing, while keeping the full Firebase Admin + Client SDK architecture intact.
3. **Java Runtime for Firebase Emulator Suite**: Java Runtime is not installed on this machine (`java -version` returned missing runtime), so Firebase Local Emulator Suite cannot run locally until OpenJDK is installed.
4. **Razorpay & Shipping Provider Keys**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and courier API credentials are required for live payment/shipping execution.
