import { NextResponse } from "next/server";
import { FIREBASE_PROJECT_ID } from "@/lib/firebase/client";
import { dispatchBrevoEmail, dispatchTelegram } from "@/lib/notifications/dispatch";
import {
  buildAbandonedCartRecoveryEmail,
  formatAbandonedCartTelegram,
} from "@/lib/notifications/templates";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const baseUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;
  const cutoffMs = Date.now() - 60 * 60 * 1000;
  const maxAgeMs = Date.now() - 48 * 60 * 60 * 1000;

  try {
    const queryRes = await fetch(`${baseUrl}:runQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "abandoned_carts" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: "storeBrand" },
                    op: "EQUAL",
                    value: { stringValue: "hyphen" },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "notified" },
                    op: "EQUAL",
                    value: { booleanValue: false },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "recovered" },
                    op: "EQUAL",
                    value: { booleanValue: false },
                  },
                },
              ],
            },
          },
          limit: 30,
        },
      }),
    });

    if (!queryRes.ok) {
      return NextResponse.json({ processed: 0, note: "Firestore query skipped" });
    }

    const rows = (await queryRes.json()) as Array<{
      document?: {
        name: string;
        fields?: Record<string, { stringValue?: string; integerValue?: string; timestampValue?: string; arrayValue?: { values?: unknown[] } }>;
      };
    }>;

    let processed = 0;

    for (const row of rows) {
      const doc = row.document;
      if (!doc?.fields) continue;
      const f = doc.fields;
      const lastActiveMs = f.lastActive?.timestampValue
        ? new Date(f.lastActive.timestampValue).getTime()
        : 0;
      if (!lastActiveMs || lastActiveMs > cutoffMs || lastActiveMs < maxAgeMs) {
        continue;
      }

      const email = f.email?.stringValue || "";
      const phone = f.phone?.stringValue || "";
      const name = f.name?.stringValue || "there";
      const subtotalPaise = Number(f.subtotal?.integerValue || 0);
      const itemsCount = f.cartItems?.arrayValue?.values?.length || 1;

      if (email) {
        const emailDoc = buildAbandonedCartRecoveryEmail({
          customerName: name,
          subtotalPaise,
          couponCode: "GLOW10",
        });
        await dispatchBrevoEmail({
          to: [{ email, name }],
          subject: emailDoc.subject,
          htmlContent: emailDoc.htmlContent,
          textContent: emailDoc.textContent,
          tag: "cron-abandoned-cart",
        });
      }

      if (phone) {
        await dispatchTelegram(
          formatAbandonedCartTelegram({
            name,
            phone,
            email,
            subtotalRupees: subtotalPaise / 100,
            itemsCount,
            couponCode: "GLOW10",
          }),
          false
        );
      }

      await fetch(
        `https://firestore.googleapis.com/v1/${doc.name}?updateMask.fieldPaths=notified`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fields: { notified: { booleanValue: true } },
          }),
        }
      );
      processed++;
    }

    return NextResponse.json({ processed });
  } catch {
    return NextResponse.json({ processed: 0 });
  }
}
