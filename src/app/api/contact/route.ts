import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SUPPORT_EMAIL,
  dispatchBrevoEmail,
  dispatchTelegram,
} from "@/lib/notifications/dispatch";
import { resolveClientGeo } from "@/lib/notifications/geo";
import {
  buildContactCopyEmail,
  formatContactFormTelegram,
} from "@/lib/notifications/templates";

const contactSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().max(25).optional(),
  subject: z.string().min(1).max(160).default("General Support"),
  orderId: z.string().max(60).optional(),
  message: z.string().min(2).max(4000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill out all required contact fields." },
        { status: 400 }
      );
    }

    const geo = await resolveClientGeo(req);
    const data = parsed.data;
    const emailDoc = buildContactCopyEmail({ ...data, geo });
    const telegramText = formatContactFormTelegram({ ...data, geo });

    const [tgRes, brevoRes] = await Promise.allSettled([
      dispatchTelegram(telegramText, false),
      dispatchBrevoEmail({
        to: [{ email: SUPPORT_EMAIL, name: "HYPHEN Support" }],
        replyTo: { email: data.email, name: data.name },
        subject: emailDoc.subject,
        htmlContent: emailDoc.htmlContent,
        textContent: emailDoc.textContent,
        tag: "contact-form",
      }),
    ]);

    return NextResponse.json({
      submitted: true,
      telegramSent: tgRes.status === "fulfilled" && tgRes.value,
      emailSent: brevoRes.status === "fulfilled" && brevoRes.value,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process contact submission." },
      { status: 500 }
    );
  }
}
