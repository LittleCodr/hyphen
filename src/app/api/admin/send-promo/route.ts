import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import { dispatchBrevoBatch } from "@/lib/notifications/dispatch";
import { buildPromoLetterEmail } from "@/lib/notifications/templates";

const schema = z.object({
  subject: z.string().min(3).max(160),
  bodyText: z.string().min(5).max(5000),
  couponCode: z.string().max(40).optional(),
  recipients: z
    .array(
      z.object({
        email: z.string().email(),
        name: z.string().optional(),
      })
    )
    .min(1)
    .max(500),
});

export async function POST(req: Request) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid promo email payload" }, { status: 400 });
  }

  const letter = buildPromoLetterEmail({
    subject: parsed.data.subject,
    bodyText: parsed.data.bodyText,
    couponCode: parsed.data.couponCode,
  });

  const result = await dispatchBrevoBatch({
    recipients: parsed.data.recipients,
    subject: letter.subject,
    htmlContent: letter.htmlContent,
    textContent: letter.textContent,
    tag: "admin-promo-letter",
  });

  return NextResponse.json({
    sent: result.sent,
    failed: result.failed,
    actor: actor.email,
  });
}
