import { isSyntheticFallbackEmail } from "@/lib/notifications/templates";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const BREVO_API_KEY = process.env.BREVO_API_KEY || "";
const SENDER_EMAIL =
  process.env.BREVO_SENDER_EMAIL || "care@namonarayanaghee.store";
const SENDER_NAME = process.env.BREVO_SENDER_NAME || "HYPHEN Care";
export const SUPPORT_EMAIL =
  process.env.BREVO_SUPPORT_EMAIL || "care@letshyphen.com";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";

const VISIT_TELEGRAM_BOT_TOKEN = process.env.VISIT_TELEGRAM_BOT_TOKEN || "";
const VISIT_TELEGRAM_CHAT_ID =
  process.env.VISIT_TELEGRAM_CHAT_ID || TELEGRAM_CHAT_ID;

export async function dispatchTelegram(
  text: string,
  useAdBot = false
): Promise<boolean> {
  if (process.env.NODE_ENV === "test") return true;
  const token = useAdBot ? VISIT_TELEGRAM_BOT_TOKEN : TELEGRAM_BOT_TOKEN;
  const chatId = useAdBot ? VISIT_TELEGRAM_CHAT_ID : TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text:
          text.length > 4000 ? `${text.slice(0, 3985)}\n...[truncated]` : text,
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

export async function dispatchBrevoEmail(params: {
  to: Array<{ email: string; name?: string }>;
  bcc?: Array<{ email: string; name?: string }>;
  replyTo?: { email: string; name?: string };
  subject: string;
  htmlContent: string;
  textContent?: string;
  tag?: string;
  entityRefId?: string;
}): Promise<boolean> {
  if (process.env.NODE_ENV === "test") return true;
  if (!BREVO_API_KEY) return false;

  const validRecipients = params.to.filter(
    (r) => !isSyntheticFallbackEmail(r.email)
  );
  if (validRecipients.length === 0) return false;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: SENDER_NAME, email: SENDER_EMAIL },
        to: validRecipients,
        ...(params.bcc && params.bcc.length > 0 ? { bcc: params.bcc } : {}),
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
        subject: params.subject,
        htmlContent: params.htmlContent,
        ...(params.textContent ? { textContent: params.textContent } : {}),
        headers: {
          ...(params.tag ? { "X-Mailin-Tag": params.tag } : {}),
          "Auto-Submitted": "auto-generated",
          ...(params.entityRefId
            ? { "X-Entity-Ref-ID": params.entityRefId }
            : {}),
          "List-Unsubscribe": `<mailto:${SUPPORT_EMAIL}?subject=unsubscribe>`,
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

export async function dispatchBrevoBatch(params: {
  recipients: Array<{ email: string; name?: string }>;
  subject: string;
  htmlContent: string;
  textContent: string;
  tag?: string;
}): Promise<{ sent: number; failed: number }> {
  const valid = params.recipients.filter(
    (r) => !isSyntheticFallbackEmail(r.email)
  );
  let sent = 0;
  let failed = 0;

  // Brevo messageVersions supports up to 100 recipients per request
  for (let i = 0; i < valid.length; i += 100) {
    const chunk = valid.slice(i, i + 100);
    if (process.env.NODE_ENV === "test") {
      sent += chunk.length;
      continue;
    }
    try {
      const res = await fetch(BREVO_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: { name: SENDER_NAME, email: SENDER_EMAIL },
          subject: params.subject,
          htmlContent: params.htmlContent,
          textContent: params.textContent,
          headers: {
            ...(params.tag ? { "X-Mailin-Tag": params.tag } : {}),
            "List-Unsubscribe": `<mailto:${SUPPORT_EMAIL}?subject=unsubscribe>`,
          },
          messageVersions: chunk.map((r) => ({
            to: [{ email: r.email, name: r.name || "HYPHEN Customer" }],
          })),
        }),
      });
      if (res.ok) sent += chunk.length;
      else failed += chunk.length;
    } catch {
      failed += chunk.length;
    }
  }

  return { sent, failed };
}
