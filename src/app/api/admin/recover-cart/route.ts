import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import { dispatchBrevoEmail, dispatchTelegram } from "@/lib/notifications/dispatch";
import {
  buildAbandonedCartRecoveryEmail,
  formatAbandonedCartTelegram,
} from "@/lib/notifications/templates";

const schema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
  name: z.string().optional(),
  subtotalPaise: z.number().nonnegative(),
  itemsCount: z.number().int().positive().default(1),
  couponCode: z.string().optional(),
});

export async function POST(req: Request) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart recovery payload" }, { status: 400 });
  }

  const data = parsed.data;
  let emailSent = false;
  if (data.email) {
    const emailDoc = buildAbandonedCartRecoveryEmail({
      customerName: data.name || "there",
      subtotalPaise: data.subtotalPaise,
      couponCode: data.couponCode || "GLOW10",
    });
    emailSent = await dispatchBrevoEmail({
      to: [{ email: data.email, name: data.name }],
      subject: emailDoc.subject,
      htmlContent: emailDoc.htmlContent,
      textContent: emailDoc.textContent,
      tag: "abandoned-cart-recovery",
    });
  }

  const telegramSent = await dispatchTelegram(
    formatAbandonedCartTelegram({
      name: data.name,
      phone: data.phone,
      email: data.email,
      subtotalRupees: data.subtotalPaise / 100,
      itemsCount: data.itemsCount,
      couponCode: data.couponCode || "GLOW10",
    }),
    false
  );

  return NextResponse.json({ emailSent, telegramSent });
}
