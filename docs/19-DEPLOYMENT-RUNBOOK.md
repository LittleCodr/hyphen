# 19 — Deployment Runbook

1. Provision separate Firebase projects for `staging` and `production`.
2. Configure `.env.local` / production secrets from `.env.example`.
3. Deploy Firestore rules & indexes: `firebase deploy --only firestore:rules,firestore:indexes`.
4. Deploy Storage rules: `firebase deploy --only storage`.
5. Seed initial catalogue data via `npm run seed:firestore` (after verifying target project).
6. Build & verify Next.js production bundle: `npm run build`.
7. Verify `/api/health`, `/sitemap.xml`, `/robots.txt`, `/api/feeds/google-shopping`, and Razorpay webhook endpoint.
