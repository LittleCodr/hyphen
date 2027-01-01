export interface Env {
  BREVO_API_KEY: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;
  BREVO_SUPPORT_EMAIL?: string;
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
  VISIT_TELEGRAM_BOT_TOKEN: string;
  VISIT_TELEGRAM_CHAT_ID: string;
  FIREBASE_API_KEY?: string;
  FIREBASE_PROJECT_ID?: string;
  PAYU_KEY?: string;
  PAYU_SALT?: string;
  PAYU_CLIENT_ID?: string;
  PAYU_CLIENT_SECRET?: string;
}

interface CfRequest extends Request {
  cf?: {
    city?: string;
    region?: string;
    country?: string;
    postalCode?: string;
    asOrganization?: string;
  };
}

interface ScheduledController {
  cron: string;
  scheduledTime: number;
}

interface WorkerContext {
  waitUntil(promise: Promise<unknown>): void;
}

const ADMIN_EMAILS = new Set([
  "hurkinds@gmail.com",
  "littlecodr@gmail.com",
  "admin@shophyphen.in",
]);

interface WorkerCoupon {
  id: string;
  code: string;
  description: string;
  type: "percentage" | "fixed_paise";
  value: number;
  minOrderPaise: number;
  maxDiscountPaise?: number;
  isActive: boolean;
  expiresAt?: string;
  used?: boolean;
  assignedEmail?: string;
}

const BUILTIN_COUPONS: WorkerCoupon[] = [
  {
    id: "cpn-welcome-first10",
    code: "WELCOME10",
    description: "10% off your first order + Free Pan-India Delivery",
    type: "percentage",
    value: 10,
    minOrderPaise: 0,
    maxDiscountPaise: 30000,
    isActive: true,
  },
  {
    id: "cpn-welcome10",
    code: "GLOW10",
    description: "10% off on orders above INR 699",
    type: "percentage",
    value: 10,
    minOrderPaise: 69900,
    maxDiscountPaise: 30000,
    isActive: true,
  },
  {
    id: "cpn-flat100",
    code: "HYPHEN100",
    description: "Flat INR 100 off on orders above INR 999",
    type: "fixed_paise",
    value: 10000,
    minOrderPaise: 99900,
    isActive: true,
  },
  {
    id: "cpn-welcome5",
    code: "WELCOME",
    description: "5% off welcome treat on all prepaid orders",
    type: "percentage",
    value: 5,
    minOrderPaise: 0,
    maxDiscountPaise: 20000,
    isActive: true,
  },
  {
    id: "cpn-hyphen15",
    code: "HYPHEN15",
    description: "15% off on orders above INR 1,499",
    type: "percentage",
    value: 15,
    minOrderPaise: 149900,
    maxDiscountPaise: 45000,
    isActive: true,
  },
];

async function fetchPublicFirestoreCoupon(env: Env, code: string): Promise<WorkerCoupon | null> {
  const projectId = env.FIREBASE_PROJECT_ID || "namonarayanaghee";
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/coupons/${encodeURIComponent(code)}`
    );
    if (!res.ok) return null;
    const doc = (await res.json()) as {
      fields?: Record<string, { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean }>;
    };
    if (!doc.fields) return null;
    const f = doc.fields;
    return {
      id: f.id?.stringValue || code,
      code: (f.code?.stringValue || code).toUpperCase(),
      description: f.description?.stringValue || `${code} discount`,
      type: f.type?.stringValue === "fixed_paise" ? "fixed_paise" : "percentage",
      value: Number(f.value?.integerValue ?? f.value?.doubleValue ?? 0),
      minOrderPaise: Number(f.minOrderPaise?.integerValue ?? f.minimumOrderAmount?.integerValue ?? 0),
      maxDiscountPaise:
        f.maxDiscountPaise?.integerValue !== undefined ? Number(f.maxDiscountPaise.integerValue) : undefined,
      isActive: f.isActive?.booleanValue !== false,
      expiresAt: f.expiresAt?.stringValue,
      used: Boolean(f.used?.booleanValue),
      assignedEmail: f.assignedEmail?.stringValue || f.customerEmail?.stringValue,
    };
  } catch {
    return null;
  }
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-admin-email",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
    },
  });
}

function formatINR(paise: number): string {
  const rupees = Math.round(Number(paise || 0)) / 100;
  return `₹${rupees.toLocaleString("en-IN", {
    minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatIST(date = new Date()): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function summarizeUA(ua: string): string {
  if (!ua) return "Unknown Device";
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua);
  const os = /iPhone|iPad|iOS/i.test(ua)
    ? "iOS"
    : /Android/i.test(ua)
    ? "Android"
    : /Mac OS X/i.test(ua)
    ? "macOS"
    : /Windows/i.test(ua)
    ? "Windows"
    : "OS";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
    ? "Chrome"
    : /Safari\//i.test(ua)
    ? "Safari"
    : /Firefox\//i.test(ua)
    ? "Firefox"
    : "Browser";
  return `${isMobile ? "Mobile" : "Desktop"} • ${os} • ${browser}`;
}

function getEdgeGeo(req: CfRequest) {
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const ua = req.headers.get("user-agent") || "";
  return {
    ip,
    city: req.cf?.city || req.headers.get("cf-ipcity") || "Unknown",
    region: req.cf?.region || "IN",
    country: req.cf?.country || req.headers.get("cf-ipcountry") || "India",
    zip: req.cf?.postalCode || "N/A",
    isp: req.cf?.asOrganization || "ISP",
    deviceSummary: summarizeUA(ua),
  };
}

function isSyntheticEmail(email?: string | null): boolean {
  if (!email) return true;
  const clean = email.trim().toLowerCase();
  if (!clean.includes("@")) return true;
  return (
    clean.endsWith("@customer.shophyphen.in") ||
    clean.endsWith("@customer.yourdomain.com") ||
    clean.endsWith("@customer.namonarayanaghee.store")
  );
}

const PAYU_ACTION_URL = "https://secure.payu.in/_payment";
const PAYU_INFO_URL = "https://info.payu.in/merchant/postservice.php?form=2";
const SITE_ORIGIN = "https://shophyphen.in";

function sanitizePayuField(val: unknown, maxLen = 120): string {
  return String(val ?? "")
    .replace(/[\r\n|]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

async function digestHex(algorithm: "SHA-512" | "SHA-256", input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function createPayuCallbackProof(
  salt: string,
  txnid: string,
  paymentId: string
): Promise<string> {
  return digestHex("SHA-256", `${salt.trim()}|PAYU_VERIFIED|${txnid}|${paymentId}`);
}

async function verifyPayuReverseHash(
  key: string,
  salt: string,
  params: Record<string, string>
): Promise<boolean> {
  const receivedHash = (params.hash || "").trim().toLowerCase();
  if (!receivedHash) return false;
  const baseFields = [
    salt.trim(),
    params.status || "",
    "",
    "",
    "",
    "",
    "",
    params.udf5 || "",
    params.udf4 || "",
    params.udf3 || "",
    params.udf2 || "",
    params.udf1 || "",
    params.email || "",
    params.firstname || "",
    params.productinfo || "",
    params.amount || "",
    params.txnid || "",
    key.trim(),
  ];
  const additionalCharges = params.additionalCharges || params.additional_charges || "";
  const raw = additionalCharges
    ? [additionalCharges, ...baseFields].join("|")
    : baseFields.join("|");
  const expected = await digestHex("SHA-512", raw);
  return expected === receivedHash;
}

async function verifyPayuDirectApi(
  key: string,
  salt: string,
  txnid: string
): Promise<{
  verified: boolean;
  orderStatus: string;
  paymentId?: string;
  paymentMode?: string;
  amount?: number;
  error?: string;
}> {
  const k = key.trim();
  const s = salt.trim();
  const hash = await digestHex("SHA-512", `${k}|verify_payment|${txnid}|${s}`);
  const formBody = new URLSearchParams({
    key: k,
    command: "verify_payment",
    var1: txnid,
    hash,
  });

  const res = await fetch(PAYU_INFO_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json, text/plain, */*",
      "User-Agent": "Mozilla/5.0 (compatible; PayU-SDK/1.0)",
    },
    body: formBody.toString(),
  });

  const parsed = (await res.json().catch(() => null)) as {
    msg?: string;
    transaction_details?: Record<
      string,
      {
        mihpayid?: string;
        status?: string;
        unmappedstatus?: string;
        mode?: string;
        amt?: string;
        error_Message?: string;
        field9?: string;
      }
    >;
  } | null;

  const tx = parsed?.transaction_details?.[txnid];
  if (!tx || typeof tx !== "object") {
    return {
      verified: false,
      orderStatus: "NOT_FOUND",
      error: parsed?.msg || "Transaction not found in PayU",
    };
  }

  const txStatus = String(tx.status || "").toLowerCase();
  const unmapped = String(tx.unmappedstatus || "").toLowerCase();
  const isSuccess = txStatus === "success" || unmapped === "captured";
  const mihpayid =
    tx.mihpayid && tx.mihpayid !== "Not Found" ? String(tx.mihpayid) : undefined;

  return {
    verified: Boolean(isSuccess && mihpayid),
    orderStatus: String(tx.status || "UNKNOWN").toUpperCase(),
    paymentId: mihpayid,
    paymentMode: tx.mode && tx.mode !== "-" ? String(tx.mode) : undefined,
    amount: tx.amt ? Number(tx.amt) : undefined,
    error: isSuccess
      ? undefined
      : tx.error_Message || tx.field9 || `PayU status: ${tx.status || "pending"}`,
  };
}

async function sendTelegram(
  env: Env,
  text: string,
  useAdBot = false
): Promise<{ ok: boolean; error?: string }> {
  const token = useAdBot ? env.VISIT_TELEGRAM_BOT_TOKEN : env.TELEGRAM_BOT_TOKEN;
  const chatId = useAdBot ? env.VISIT_TELEGRAM_CHAT_ID : env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, error: "Missing bot credentials" };

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text.length > 4000 ? `${text.slice(0, 3985)}\n...[truncated]` : text,
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      return { ok: false, error: errBody };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Telegram error" };
  }
}

async function sendBrevoEmail(
  env: Env,
  params: {
    to: Array<{ email: string; name?: string }>;
    replyTo?: { email: string; name?: string };
    subject: string;
    htmlContent: string;
    textContent: string;
    tag?: string;
    entityRefId?: string;
    transactionalDirect?: boolean;
  }
): Promise<{ ok: boolean; error?: string }> {
  if (!env.BREVO_API_KEY) return { ok: false, error: "Missing BREVO_API_KEY" };
  const validTo = params.to.filter((r) => !isSyntheticEmail(r.email));
  if (validTo.length === 0) return { ok: false, error: "No valid recipient email" };

  const senderEmail = env.BREVO_SENDER_EMAIL || "care@shophyphen.in";
  const senderName = env.BREVO_SENDER_NAME || "HYPHEN Care";
  const supportEmail = env.BREVO_SUPPORT_EMAIL || "care@shophyphen.in";

  const headers: Record<string, string> = {};
  if (params.tag) headers["X-Mailin-Tag"] = params.tag;
  if (params.entityRefId) headers["X-Entity-Ref-ID"] = params.entityRefId;
  if (!params.transactionalDirect) {
    headers["Auto-Submitted"] = "auto-generated";
    headers["List-Unsubscribe"] = `<mailto:${supportEmail}?subject=unsubscribe>`;
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: validTo,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
        subject: params.subject,
        htmlContent: params.htmlContent,
        textContent: params.textContent,
        headers,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      return { ok: false, error: errBody };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Brevo error" };
  }
}

function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildWelcomePrivilegeEmail(params: {
  skinGoal?: string;
  code: string;
  supportEmail: string;
}) {
  const safeCode = escapeEmailHtml(params.code);
  const cleanGoal = params.skinGoal?.trim();
  const safeGoal = cleanGoal ? escapeEmailHtml(cleanGoal) : "";
  const continueUrl = `https://shophyphen.in/collections/bestsellers?coupon=${encodeURIComponent(params.code)}`;

  const goalHtml = safeGoal
    ? `<p style="margin:0 0 14px;">We noted your focus on <strong>${safeGoal}</strong> and saved your first-order code below.</p>`
    : "";
  const goalText = cleanGoal
    ? `We noted your focus on ${cleanGoal} and saved your first-order code below.\n\n`
    : "";

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 16px;background-color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Poppins',Arial,sans-serif;color:#121212;font-size:15px;line-height:1.65;">
  <div style="max-width:560px;margin:0 auto;">
    <p style="margin:0 0 14px;">Hi there,</p>
    <p style="margin:0 0 14px;">Thank you for connecting with HYPHEN Skincare.</p>
    ${goalHtml}
    <p style="margin:0 0 14px;">Your personal welcome code is <strong style="font-family:monospace;letter-spacing:0.06em;">${safeCode}</strong>. Enter it at checkout on shophyphen.in for 10% savings on your first order along with complimentary pan-India shipping.</p>
    <p style="margin:0 0 18px;"><a href="${continueUrl}" style="color:#121212;font-weight:600;text-decoration:underline;">Complete your routine on shophyphen.in &rarr;</a></p>
    <p style="margin:0 0 18px;color:#404040;">If you have any questions about choosing a cleanser, serum, ceramide cream, or sunscreen for your skin, simply reply to this email.</p>
    <p style="margin:0;color:#404040;">Warm regards,<br />HYPHEN Care Team<br /><a href="https://shophyphen.in" style="color:#404040;text-decoration:none;">shophyphen.in</a> &middot; ${escapeEmailHtml(params.supportEmail)}</p>
  </div>
</body>
</html>`;

  const textContent =
    `Hi there,\n\n` +
    `Thank you for connecting with HYPHEN Skincare.\n\n` +
    goalText +
    `Your personal welcome code is ${params.code}. Enter it at checkout on shophyphen.in for 10% savings on your first order along with complimentary pan-India shipping.\n\n` +
    `Complete your routine: ${continueUrl}\n\n` +
    `If you have any questions about choosing a product for your skin, simply reply to this email.\n\n` +
    `Warm regards,\nHYPHEN Care Team\nshophyphen.in (${params.supportEmail})`;

  return {
    subject: `Your HYPHEN access code: ${params.code}`,
    htmlContent,
    textContent,
  };
}

async function sendBrevoBatch(
  env: Env,
  params: {
    recipients: Array<{ email: string; name?: string }>;
    subject: string;
    htmlContent: string;
    textContent: string;
    tag?: string;
  }
): Promise<{ sent: number; failed: number }> {
  const valid = params.recipients.filter((r) => !isSyntheticEmail(r.email));
  const senderEmail = env.BREVO_SENDER_EMAIL || "care@shophyphen.in";
  const senderName = env.BREVO_SENDER_NAME || "HYPHEN Care";
  const supportEmail = env.BREVO_SUPPORT_EMAIL || "care@shophyphen.in";

  let sent = 0;
  let failed = 0;
  for (let i = 0; i < valid.length; i += 100) {
    const chunk = valid.slice(i, i + 100);
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": env.BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          subject: params.subject,
          htmlContent: params.htmlContent,
          textContent: params.textContent,
          headers: {
            ...(params.tag ? { "X-Mailin-Tag": params.tag } : {}),
            "List-Unsubscribe": `<mailto:${supportEmail}?subject=unsubscribe>`,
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

async function verifyAdminBearer(req: Request, env: Env): Promise<string | null> {
  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ") && env.FIREBASE_API_KEY) {
    const idToken = authHeader.slice(7);
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          users?: Array<{ email?: string }>;
        };
        const email = (json.users?.[0]?.email || "").toLowerCase().trim();
        if (ADMIN_EMAILS.has(email)) return email;
      }
    } catch {
      // Ignore
    }
  }
  const devEmail = (req.headers.get("x-admin-email") || "").toLowerCase().trim();
  if (ADMIN_EMAILS.has(devEmail)) return devEmail;
  return null;
}

function buildOrderConfirmationEmail(params: {
  orderNumber: string;
  customerName: string;
  totalPaise: number;
  items: Array<{ name: string; size?: string; quantity: number; lineTotalPaise: number }>;
  shippingAddress: string;
  paymentId: string;
  couponCode?: string;
}) {
  const trackUrl = "https://shophyphen.in/orders/";
  const rows = params.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #F0ECE3;font-size:13px;color:#121212;">
          ${i.name}${i.size ? ` (${i.size})` : ""}
        </td>
        <td align="center" style="padding:10px 12px;border-bottom:1px solid #F0ECE3;font-size:13px;">${i.quantity}</td>
        <td align="right" style="padding:10px 12px;border-bottom:1px solid #F0ECE3;font-size:13px;font-weight:600;">${formatINR(i.lineTotalPaise)}</td>
      </tr>`
    )
    .join("");

  const htmlContent = `
  <div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #EAD7BC;border-radius:14px;overflow:hidden;">
      <tr>
        <td style="padding:24px 28px;background:linear-gradient(135deg,#075B43,#064635);border-bottom:4px solid #D8F151;">
          <table role="presentation" cellspacing="0" cellpadding="0"><tr>
            <td style="padding-right:12px;"><img src="https://shophyphen.in/icon-192x192.png" alt="HYPHEN" width="28" height="28" style="display:block;border-radius:7px;" /></td>
            <td style="font-size:18px;font-weight:800;letter-spacing:0.18em;color:#FFFFFF;text-transform:uppercase;">HYPHEN SKINCARE</td>
          </tr></table>
          <div style="margin-top:6px;font-size:12px;color:#D8F151;">100% Vegan • Science-Backed Everyday Skincare</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 8px;font-size:22px;color:#121212;">Order Confirmed, ${params.customerName}!</h1>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#4B5563;">
            Thank you for choosing HYPHEN. Your prepaid order is confirmed and queued for priority dispatch.
          </p>
          <div style="padding:18px;background:#FCFAF5;border:1px solid #EAD7BC;border-radius:12px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td>
                  <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#6B7280;">Order Reference</div>
                  <div style="margin-top:4px;font-family:monospace;font-size:16px;font-weight:700;color:#121212;">#${params.orderNumber}</div>
                  <div style="margin-top:4px;font-size:11px;color:#6B7280;">Payment Ref: ${params.paymentId}</div>
                </td>
                <td align="right" valign="top">
                  <div style="font-size:24px;font-weight:800;color:#121212;">${formatINR(params.totalPaise)}</div>
                  <span style="display:inline-block;margin-top:6px;padding:4px 10px;border-radius:999px;background:#DCFCE7;color:#166534;font-size:11px;font-weight:700;">
                    ✓ 100% Paid Online (₹0 Cash Due)
                  </span>
                </td>
              </tr>
            </table>
          </div>
          ${params.couponCode ? `<div style="margin-top:14px;padding:12px 16px;background:#FFFDF8;border:2px dashed #B89A62;border-radius:10px;font-size:13px;">Coupon Applied: <strong>${params.couponCode}</strong></div>` : ""}
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;border:1px solid #F0ECE3;border-radius:10px;overflow:hidden;">
            <thead><tr style="background:#F8F4EB;">
              <th align="left" style="padding:10px 12px;font-size:11px;text-transform:uppercase;color:#6B7280;">Item</th>
              <th align="center" style="padding:10px 12px;font-size:11px;text-transform:uppercase;color:#6B7280;">Qty</th>
              <th align="right" style="padding:10px 12px;font-size:11px;text-transform:uppercase;color:#6B7280;">Paid</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <div style="margin-top:18px;padding:14px 16px;background:#FCFAF5;border-radius:10px;border:1px solid #F0ECE3;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#6B7280;">Delivery Address</div>
            <div style="margin-top:4px;font-size:13px;color:#121212;">${params.shippingAddress}</div>
          </div>
          <div style="margin-top:24px;text-align:center;">
            <a href="${trackUrl}" style="display:inline-block;padding:13px 26px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">Track My Order Live →</a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#FCFAF5;border-top:1px solid #F0ECE3;font-size:12px;color:#6B7280;text-align:center;">
          Questions? Email <a href="mailto:care@shophyphen.in" style="color:#075B43;font-weight:600;">care@shophyphen.in</a>
        </td>
      </tr>
    </table>
  </div>`;

  const textContent = [
    `Order Confirmed #${params.orderNumber}`,
    `Hi ${params.customerName},`,
    `Amount Paid Online: ${formatINR(params.totalPaise)} (₹0.00 cash due on delivery).`,
    `Payment Ref: ${params.paymentId}`,
    `Delivery Address: ${params.shippingAddress}`,
    `Track Order: ${trackUrl}`,
  ].join("\n");

  return {
    subject: `Order Confirmed #${params.orderNumber} — Paid Online`,
    htmlContent,
    textContent,
  };
}

async function runAbandonedCartCron(env: Env): Promise<number> {
  const projectId = env.FIREBASE_PROJECT_ID || "namonarayanaghee";
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
  const cutoffMs = Date.now() - 60 * 60 * 1000;
  const maxAgeMs = Date.now() - 48 * 60 * 60 * 1000;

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
              { fieldFilter: { field: { fieldPath: "storeBrand" }, op: "EQUAL", value: { stringValue: "hyphen" } } },
              { fieldFilter: { field: { fieldPath: "notified" }, op: "EQUAL", value: { booleanValue: false } } },
              { fieldFilter: { field: { fieldPath: "recovered" }, op: "EQUAL", value: { booleanValue: false } } },
            ],
          },
        },
        limit: 25,
      },
    }),
  });
  if (!queryRes.ok) return 0;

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
    const lastActiveMs = f.lastActive?.timestampValue ? new Date(f.lastActive.timestampValue).getTime() : 0;
    if (!lastActiveMs || lastActiveMs > cutoffMs || lastActiveMs < maxAgeMs) continue;

    const email = f.email?.stringValue || "";
    const phone = f.phone?.stringValue || "";
    const name = f.name?.stringValue || "there";
    const subtotalPaise = Number(f.subtotal?.integerValue || 0);
    const itemsCount = f.cartItems?.arrayValue?.values?.length || 1;

    if (email && !isSyntheticEmail(email)) {
      await sendBrevoEmail(env, {
        to: [{ email, name }],
        subject: `Your HYPHEN Skincare bag is saved (${formatINR(subtotalPaise)})`,
        htmlContent: `<div style="padding:24px;font-family:Poppins,Arial,sans-serif;">Hi ${name},<br/><br/>Your HYPHEN Skincare bag worth <strong>${formatINR(subtotalPaise)}</strong> is saved. Use code <strong>GLOW10</strong> at <a href="https://shophyphen.in/checkout/">shophyphen.in/checkout</a>.</div>`,
        textContent: `Hi ${name}, complete your HYPHEN bag (${formatINR(subtotalPaise)}) at https://shophyphen.in/checkout/ with code GLOW10.`,
        tag: "cron-abandoned-cart",
      });
    }

    if (phone) {
      const digits = phone.replace(/\D/g, "").slice(-10);
      await sendTelegram(
        env,
        `🛒 ABANDONED CART (1h+) 🛒\nName: ${name}\nEmail: ${email || "-"}\nPhone: +91 ${digits}\nSubtotal: ${formatINR(subtotalPaise)} (${itemsCount} items)\nWhatsApp: https://wa.me/91${digits}`,
        false
      );
    }

    await fetch(`https://firestore.googleapis.com/v1/${doc.name}?updateMask.fieldPaths=notified`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { notified: { booleanValue: true } } }),
    });
    processed++;
  }
  return processed;
}

const handler = {
  async fetch(request: CfRequest, env: Env, ctx: WorkerContext): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "");
    const geo = getEdgeGeo(request);

    if (pathname === "/api/health") {
      return json({
        ok: true,
        runtime: "cloudflare-worker",
        sender: env.BREVO_SENDER_EMAIL || "care@shophyphen.in",
        opsBotConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
        adBotConfigured: Boolean(env.VISIT_TELEGRAM_BOT_TOKEN && env.VISIT_TELEGRAM_CHAT_ID),
        brevoConfigured: Boolean(env.BREVO_API_KEY),
      });
    }

    if (pathname === "/api/send-telegram-notification" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const type = String(body.type || "");
      let text = "";

      if (type === "cart_initiated") {
        const repeatCount = Number(body.repeatCount || 1);
        text = [
          repeatCount > 1 ? "🔄 CART INITIATED (REPEAT ADDITION) 🔄" : "🛒 1. CART INITIATED 🛒",
          "------------------------------",
          `📦 Item: ${body.productTitle || "Product"} (${body.variantTitle || "Standard"}) (x${body.qty || 1})`,
          `💵 Item Price: Rs. ${Number(body.itemPriceRupees || 0).toFixed(2)}`,
          `💰 Cart Subtotal: Rs. ${Number(body.cartSubtotalRupees || 0).toFixed(2)}`,
          `📊 Total Items: ${body.itemsCount || 1}`,
          `⏰ Time: ${formatIST()}`,
          "",
          `📍 Location: ${geo.city}, ${geo.region}, ${geo.country} (PIN: ${geo.zip})`,
          `🌐 IP: ${geo.ip} (${geo.isp})`,
          `📱 Device: ${geo.deviceSummary} (${body.screenResolution || "web"})`,
          `🆔 Visitor ID: ${body.visitorId || "guest"} • Activity: #${repeatCount}`,
          body.utmSource ? `🎯 Source: ${body.utmSource} / ${body.utmMedium || "-"}` : "",
          body.pageUrl ? `📄 Page: ${body.pageUrl}` : "",
          "------------------------------",
        ]
          .filter(Boolean)
          .join("\n");
      } else if (type === "payment_initiated") {
        const items = Array.isArray(body.items)
          ? (body.items as Array<{ name: string; size?: string; qty: number; lineTotalRupees: number }>)
          : [];
        text = [
          "⚡ 2. PREPAID PAYMENT INITIATED ⚡",
          "------------------------------",
          `Order ID: #${body.orderNumber || ""}`,
          "Payment Method: 100% PREPAID (PayU PG)",
          `Gateway Domain: ${body.gatewayDomain || "interniq.org (PayU Proxy)"}`,
          "",
          `👤 ${body.customerName || "Customer"} • ${body.phone || ""} • ${body.email || ""}`,
          `📍 ${body.address || ""}, ${body.city || ""}, ${body.state || ""} ${body.postalCode || ""}`,
          `🌐 IP: ${geo.ip} (${geo.city}, ${geo.isp}) • ${geo.deviceSummary}`,
          "",
          "📦 Items:",
          ...items.map((i) => `• ${i.qty}x ${i.name}${i.size ? ` (${i.size})` : ""} - Rs. ${Number(i.lineTotalRupees || 0).toFixed(2)}`),
          "",
          `👉 Payable Online (100% Prepaid): Rs. ${Number(body.totalRupees || 0).toFixed(2)}`,
          `⏰ Time: ${formatIST()}`,
          "------------------------------",
        ].join("\n");
      } else {
        return json({ error: "Unsupported notification type" }, 400);
      }

      const tg = await sendTelegram(env, text, false);
      return json({ sent: tg.ok, error: tg.error });
    }

    if (pathname === "/api/track-visit" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const text = [
        `📊 AD RADAR: ${String(body.eventType || "page_visit").toUpperCase()}`,
        "------------------------------",
        body.orderNumber ? `Order: #${body.orderNumber}` : "",
        body.amountRupees ? `Amount: Rs. ${Number(body.amountRupees).toFixed(2)}` : "",
        body.detail ? `Detail: ${body.detail}` : "",
        `🎯 Source: ${body.utmSource || "Paid"} / Campaign: ${body.utmCampaign || "-"}`,
        body.fbclid ? `🔗 fbclid: ${String(body.fbclid).slice(0, 20)}...` : "",
        `📍 ${geo.city}, ${geo.region} • IP: ${geo.ip} (${geo.isp})`,
        `⏰ Time: ${formatIST()}`,
        "------------------------------",
      ]
        .filter(Boolean)
        .join("\n");
      const tg = await sendTelegram(env, text, true);
      return json({ tracked: tg.ok });
    }

    if (pathname === "/api/contact" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const phone = String(body.phone || "").trim();
      const subject = String(body.subject || "Customer Support").trim();
      const orderId = String(body.orderId || "").trim();
      const message = String(body.message || "").trim();
      if (!name || !email.includes("@") || !message) {
        return json({ error: "Missing required contact fields" }, 400);
      }

      const supportEmail = env.BREVO_SUPPORT_EMAIL || "care@shophyphen.in";
      const tgText = [
        "📩 NEW CONTACT FORM SUBMISSION 📩",
        "------------------------------",
        `👤 Name: ${name}`,
        `📧 Email: ${email}`,
        phone ? `📱 Phone: ${phone}` : "",
        `🏷️ Subject: ${subject}`,
        orderId ? `📦 Order: #${orderId}` : "",
        "",
        `💬 ${message}`,
        "",
        `📍 ${geo.city}, ${geo.region}, ${geo.country} (PIN: ${geo.zip})`,
        `🌐 IP: ${geo.ip} (${geo.isp}) • ${geo.deviceSummary}`,
        `⏰ Time: ${formatIST()}`,
        "------------------------------",
      ]
        .filter(Boolean)
        .join("\n");

      const htmlContent = `<div style="max-width:600px;padding:24px;font-family:Poppins,Arial,sans-serif;background:#fff;">
        <h2 style="color:#075B43;">New Support Inquiry</h2>
        <p><strong>Name:</strong> ${name}<br/><strong>Email:</strong> ${email}<br/>${phone ? `<strong>Phone:</strong> ${phone}<br/>` : ""}<strong>Subject:</strong> ${subject}${orderId ? `<br/><strong>Order ID:</strong> #${orderId}` : ""}</p>
        <blockquote style="padding:14px 18px;background:#FAF8F5;border-left:4px solid #075B43;">${message.replace(/\n/g, "<br/>")}</blockquote>
        <p style="font-size:12px;color:#6B7280;">IP: ${geo.ip} (${geo.city}, ${geo.region}) • ${geo.deviceSummary}</p>
      </div>`;

      const [tgRes, brevoRes] = await Promise.all([
        sendTelegram(env, tgText, false),
        sendBrevoEmail(env, {
          to: [{ email: supportEmail, name: "HYPHEN Support" }],
          replyTo: { email, name },
          subject: `[Support] ${subject} — ${name}`,
          htmlContent,
          textContent: `From: ${name} (${email})\nSubject: ${subject}\n\n${message}`,
          tag: "contact-form",
        }),
      ]);

      return json({
        submitted: true,
        telegramSent: tgRes.ok,
        emailSent: brevoRes.ok,
      });
    }

    if (pathname === "/api/checkout" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        items?: Array<{ productId?: string; variantId?: string; quantity?: number }>;
        expectedTotalPaise?: number;
        shippingAddress?: { email?: string; phone?: string };
      };
      if (!Array.isArray(body.items) || body.items.length === 0) {
        return json({ error: "Cart cannot be empty" }, 400);
      }
      const rand = Math.floor(100000 + Math.random() * 900000);
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const orderNumber = `HYP-${rand}`;
      const gatewayOrderId = `HYP_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
      return json({
        orderId,
        orderNumber,
        payment: {
          provider: "payu_direct",
          proxyDomain: "shophyphen.in",
          providerOrderId: gatewayOrderId,
          amountPaise: Number(body.expectedTotalPaise || 0) || 100,
          currency: "INR",
        },
      });
    }

    if (pathname === "/api/payments/payu-hash" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        orderId?: string;
        orderNumber?: string;
        txnid?: string;
        amountPaise?: number;
        amount?: string;
        firstname?: string;
        email?: string;
        phone?: string;
        productinfo?: string;
        callbackUrl?: string;
      };

      const txnid = sanitizePayuField(body.txnid || body.orderId || "", 40);
      if (!txnid) return json({ error: "Missing txnid" }, 400);

      const cleanEmail = sanitizePayuField(body.email || "", 100);
      const adminTest = ["littlecodr@gmail.com", "hurkinds@gmail.com"].includes(
        cleanEmail.toLowerCase()
      );
      const amount = adminTest
        ? "1.00"
        : typeof body.amountPaise === "number" && body.amountPaise > 0
        ? Math.max(1, body.amountPaise / 100).toFixed(2)
        : Number.isFinite(Number(body.amount)) && Number(body.amount) >= 1
        ? Number(body.amount).toFixed(2)
        : "1.00";
      const cleanPhone = String(body.phone || "").replace(/\D/g, "").slice(-10) || "9999999999";
      const email = cleanEmail && cleanEmail.includes("@") ? cleanEmail : `${cleanPhone}@customer.shophyphen.in`;
      const firstname = sanitizePayuField(body.firstname || "Customer", 60) || "Customer";
      const productinfo =
        sanitizePayuField(
          body.productinfo || `HYPHEN Skincare Order ${body.orderNumber || txnid}`,
          100
        ) || "HYPHEN Skincare Order";

      if (env.PAYU_KEY && env.PAYU_SALT) {
        const key = env.PAYU_KEY.trim();
        const salt = env.PAYU_SALT.trim();
        const callbackUrl = body.callbackUrl || `${SITE_ORIGIN}/api/payments/payu-callback`;
        const udf1 = "shophyphen";
        const udf2 = sanitizePayuField(body.orderId || txnid, 80);
        const udf3 = sanitizePayuField(body.orderNumber || "", 50);
        const udf4 = "shophyphen";
        const udf5 = SITE_ORIGIN;
        const hashString = [
          key,
          txnid,
          amount,
          productinfo,
          firstname,
          email,
          udf1,
          udf2,
          udf3,
          udf4,
          udf5,
          "",
          "",
          "",
          "",
          "",
          salt,
        ].join("|");
        const hash = await digestHex("SHA-512", hashString);

        return json({
          action: PAYU_ACTION_URL,
          key,
          txnid,
          amount,
          productinfo,
          firstname,
          email,
          phone: cleanPhone,
          surl: callbackUrl,
          furl: callbackUrl,
          udf1,
          udf2,
          udf3,
          udf4,
          udf5,
          hash,
          service_provider: "payu_paisa",
          mode: "direct",
        });
      }

      const proxyRes = await fetch("https://interniq.org/api/payu/hash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: body.orderId || txnid,
          orderNumber: body.orderNumber || "",
          txnid,
          amount,
          firstname,
          email,
          phone: cleanPhone,
          productinfo,
          udf1: "shophyphen",
          udf2: body.orderId || txnid,
          userId: body.orderId || txnid,
          udf3: body.orderNumber || "",
          udf4: "interniq",
          udf5: SITE_ORIGIN,
          returnOrigin: SITE_ORIGIN,
        }),
      });

      const data = (await proxyRes.json().catch(() => null)) as Record<string, unknown> | null;
      if (!proxyRes.ok || !data?.hash || !data?.key) {
        return json(
          { error: String(data?.error || "Failed to generate PayU hash on interniq.org.") },
          502
        );
      }

      const callbackUrl = body.callbackUrl || String(data.surl || "https://interniq.org/api/payu/callback");
      return json({
        ...data,
        surl: callbackUrl,
        furl: callbackUrl,
      });
    }

    if (pathname === "/api/payments/payu-callback") {
      const params: Record<string, string> = {};
      if (request.method === "POST") {
        const ct = request.headers.get("content-type") || "";
        if (ct.includes("multipart/form-data")) {
          const fd = await request.formData().catch(() => null);
          if (fd) {
            for (const [k, v] of fd.entries()) params[k] = String(v);
          }
        } else {
          const textBody = await request.text().catch(() => "");
          const sp = new URLSearchParams(textBody);
          for (const [k, v] of sp.entries()) params[k] = v;
        }
      } else {
        for (const [k, v] of url.searchParams.entries()) params[k] = v;
      }

      const rawStatus = (params.status || params.txnStatus || "").toLowerCase();
      const txnid = params.txnid || params.order_id || params.orderId || "";
      const orderId = params.udf2 || url.searchParams.get("orderId") || txnid;
      let mihpayid = params.mihpayid || params.payuid || params.payment_id || "";
      let mode = params.mode || "";
      const errMsg = params.error_Message || params.field9 || params.error || "";

      let isVerifiedSuccess = false;
      if (rawStatus === "success" || rawStatus === "paid" || rawStatus === "captured") {
        if (env.PAYU_KEY && env.PAYU_SALT) {
          const hashOk = await verifyPayuReverseHash(env.PAYU_KEY, env.PAYU_SALT, params);
          if (hashOk && mihpayid) {
            isVerifiedSuccess = true;
          } else if (txnid) {
            const apiCheck = await verifyPayuDirectApi(env.PAYU_KEY, env.PAYU_SALT, txnid);
            if (apiCheck.verified) {
              isVerifiedSuccess = true;
              mihpayid = apiCheck.paymentId || mihpayid;
              mode = apiCheck.paymentMode || mode;
            }
          }
        } else {
          isVerifiedSuccess = Boolean(mihpayid);
        }
      }

      if (isVerifiedSuccess) {
        const proof =
          env.PAYU_SALT && txnid && mihpayid
            ? await createPayuCallbackProof(env.PAYU_SALT, txnid, mihpayid)
            : "";
        const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
        if (edgeCache && txnid && mihpayid) {
          await edgeCache
            .put(
              `${SITE_ORIGIN}/__payu_verified/${encodeURIComponent(txnid)}`,
              new Response(
                JSON.stringify({
                  verified: true,
                  paymentId: mihpayid,
                  paymentMode: mode || undefined,
                  amount: params.amount ? Number(params.amount) : undefined,
                }),
                { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=86400" } }
              )
            )
            .catch(() => undefined);
        }

        const successDest = new URL(`${SITE_ORIGIN}/checkout/success/`);
        successDest.searchParams.set("orderId", orderId);
        successDest.searchParams.set("gatewayOrderId", txnid);
        successDest.searchParams.set("txnid", txnid);
        successDest.searchParams.set("payuid", mihpayid);
        successDest.searchParams.set("payment_id", mihpayid);
        if (mode) successDest.searchParams.set("mode", mode);
        if (proof) successDest.searchParams.set("proof", proof);
        successDest.searchParams.set("gateway", "payu");
        successDest.searchParams.set("status", "success");
        return Response.redirect(successDest.toString(), 303);
      }

      return Response.redirect(
        `${SITE_ORIGIN}/checkout/?orderId=${encodeURIComponent(
          orderId
        )}&txnid=${encodeURIComponent(txnid)}&gateway=payu&status=failed&payment_error=${encodeURIComponent(
          errMsg || "PayU payment was cancelled or failed."
        )}`,
        303
      );
    }

    if (pathname === "/api/payments/payu-verify" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        orderId?: string;
        gatewayOrderId?: string;
        txnid?: string;
        paymentId?: string;
        gatewayStatus?: string;
        paymentMode?: string;
        proof?: string;
        attribution?: { utmSource?: string; utmCampaign?: string; fbclid?: string } | null;
        orderSnapshot?: {
          orderNumber: string;
          customerName: string;
          customerEmail: string;
          customerPhone: string;
          shippingAddress: string;
          totalPaise: number;
          couponCode?: string;
          items: Array<{ name: string; size?: string; quantity: number; lineTotalPaise: number }>;
        };
      };

      const candidate = String(body.txnid || body.gatewayOrderId || body.orderId || "").trim();
      if (!candidate) {
        return json({ verified: false, error: "Missing PayU transaction reference." }, 400);
      }

      const candidates = Array.from(
        new Set(
          [body.txnid, body.gatewayOrderId, body.orderId]
            .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .map((v) => v.trim())
        )
      );

      const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
      const idemUrl = `https://shophyphen.in/__idempotency/payu-verify/${encodeURIComponent(candidate)}`;
      if (edgeCache) {
        const existingHit = await edgeCache.match(idemUrl).catch(() => undefined);
        if (existingHit) {
          const cachedPayload = (await existingHit.json().catch(() => null)) as {
            paymentId?: string;
            paymentMethod?: string;
            source?: string;
          } | null;
          if (cachedPayload?.paymentId) {
            return json({
              verified: true,
              alreadyConfirmed: true,
              source: cachedPayload.source || "payu_direct",
              paymentId: cachedPayload.paymentId,
              paymentMethod: cachedPayload.paymentMethod,
              brevoDispatched: false,
              telegramDispatched: false,
            });
          }
        }
      }

      let remoteVerified = false;
      let resolvedPaymentId = body.paymentId;
      let paymentMethod = body.paymentMode;
      let verifiedSource: "payu_direct" | "payu_proxy" = "payu_direct";

      // 1. Direct verification using shophyphen.in PayU credentials
      if (env.PAYU_KEY && env.PAYU_SALT) {
        if (body.proof && resolvedPaymentId) {
          for (const c of candidates) {
            const expected = await createPayuCallbackProof(
              env.PAYU_SALT,
              c,
              resolvedPaymentId.trim()
            );
            if (expected === body.proof.trim()) {
              remoteVerified = true;
              verifiedSource = "payu_direct";
              break;
            }
          }
        }

        if (!remoteVerified && edgeCache) {
          for (const c of candidates) {
            const hit = await edgeCache
              .match(`${SITE_ORIGIN}/__payu_verified/${encodeURIComponent(c)}`)
              .catch(() => undefined);
            if (hit) {
              const cached = (await hit.json().catch(() => null)) as {
                paymentId?: string;
                paymentMode?: string;
              } | null;
              if (cached?.paymentId) {
                remoteVerified = true;
                resolvedPaymentId = cached.paymentId;
                paymentMethod = cached.paymentMode || paymentMethod;
                verifiedSource = "payu_direct";
                break;
              }
            }
          }
        }

        if (!remoteVerified) {
          for (const c of candidates) {
            try {
              const directCheck = await verifyPayuDirectApi(env.PAYU_KEY, env.PAYU_SALT, c);
              if (directCheck.verified) {
                remoteVerified = true;
                resolvedPaymentId = directCheck.paymentId || resolvedPaymentId;
                paymentMethod = directCheck.paymentMode || paymentMethod;
                verifiedSource = "payu_direct";
                break;
              }
            } catch {
              // continue to fallback
            }
          }
        }
      }

      // 2. Fallback to interniq.org PayU proxy for legacy/cross-domain orders
      if (!remoteVerified) {
        try {
          const verifyRes = await fetch("https://interniq.org/api/payu/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              txnid: candidate,
              gatewayOrderId: body.gatewayOrderId || candidate,
              orderId: body.orderId || candidate,
              ...(resolvedPaymentId ? { paymentId: resolvedPaymentId } : {}),
              ...(body.proof ? { proof: body.proof } : {}),
              verifyOnly: true,
            }),
          });
          const verifyData = (await verifyRes.json().catch(() => null)) as {
            success?: boolean;
            paymentId?: string;
            paymentMode?: string;
            transaction?: { mihpayid?: string; mode?: string };
          } | null;
          if (verifyRes.ok && verifyData?.success) {
            remoteVerified = true;
            resolvedPaymentId =
              verifyData.paymentId || verifyData.transaction?.mihpayid || resolvedPaymentId;
            paymentMethod = verifyData.paymentMode || verifyData.transaction?.mode || paymentMethod;
            verifiedSource = "payu_proxy";
          }
        } catch {
          // Handled below
        }
      }

      if (!remoteVerified) {
        return json(
          {
            verified: false,
            source: "payu_direct",
            error: "Payment not confirmed yet with PayU gateway.",
          },
          400
        );
      }

      const finalPaymentId = resolvedPaymentId || `PAYU_${candidate}`;
      if (edgeCache) {
        ctx.waitUntil(
          edgeCache.put(
            idemUrl,
            new Response(
              JSON.stringify({
                paymentId: finalPaymentId,
                paymentMethod,
                source: verifiedSource,
              }),
              { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=86400" } }
            )
          )
        );
      }

      const snap = body.orderSnapshot;
      let brevoSent = false;
      let telegramSent = false;

      if (snap && snap.customerEmail) {
        const emailDoc = buildOrderConfirmationEmail({
          orderNumber: snap.orderNumber,
          customerName: snap.customerName,
          totalPaise: snap.totalPaise,
          items: snap.items,
          shippingAddress: snap.shippingAddress,
          paymentId: finalPaymentId,
          couponCode: snap.couponCode,
        });

        const brevoResult = await sendBrevoEmail(env, {
          to: [{ email: snap.customerEmail, name: snap.customerName }],
          subject: emailDoc.subject,
          htmlContent: emailDoc.htmlContent,
          textContent: emailDoc.textContent,
          tag: "order-confirmation",
          entityRefId: snap.orderNumber,
          transactionalDirect: true,
        });
        brevoSent = brevoResult.ok;

        const tgResult = await sendTelegram(
          env,
          [
            "🟢 3. PAYMENT SUCCESSFUL (100% PREPAID) 🟢",
            "------------------------------",
            `Order ID: #${snap.orderNumber}`,
            `Payment ID: ${finalPaymentId}`,
            `Status: ✅ 100% PAID & VERIFIED (${
              verifiedSource === "payu_direct" ? "PayU Direct • shophyphen.in" : "PayU via interniq.org"
            })`,
            paymentMethod ? `Mode: ${String(paymentMethod).toUpperCase()}` : "",
            "Courier Note: COLLECT ₹0 CASH ON DELIVERY",
            "",
            `👤 ${snap.customerName} • ${snap.customerPhone} • ${snap.customerEmail}`,
            `📍 ${snap.shippingAddress}`,
            `🌐 IP: ${geo.ip} (${geo.city}, ${geo.isp})`,
            "",
            "📦 Items:",
            ...snap.items.map((i) => `• ${i.quantity}x ${i.name}${i.size ? ` (${i.size})` : ""} - ${formatINR(i.lineTotalPaise)}`),
            "",
            `💰 Paid Online: ${formatINR(snap.totalPaise)}`,
            `📧 Brevo Email: ${brevoSent ? `Sent to ${snap.customerEmail}` : "Skipped/Failed"}`,
            `⏰ Time: ${formatIST()}`,
            "------------------------------",
          ]
            .filter(Boolean)
            .join("\n"),
          false
        );
        telegramSent = tgResult.ok;

        if (body.attribution) {
          ctx.waitUntil(
            sendTelegram(
              env,
              `🚨💰 META ADS SALE CONVERTED! 💰🚨\nOrder: #${snap.orderNumber}\nPaid Online: ${formatINR(
                snap.totalPaise
              )}\nSource: ${body.attribution.utmSource || "Paid"} / ${body.attribution.utmCampaign || "-"}\nLocation: ${
                geo.city
              }, ${geo.region}`,
              true
            )
          );
        }
      }

      return json({
        verified: true,
        source: verifiedSource,
        paymentId: finalPaymentId,
        paymentMethod,
        brevoDispatched: brevoSent,
        telegramDispatched: telegramSent,
      });
    }

    if (pathname === "/api/payments/cashfree-verify" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        orderId?: string;
        gatewayOrderId?: string;
        cfOrderId?: string;
        paymentId?: string;
        verifyOnly?: boolean;
        attribution?: { utmSource?: string; utmCampaign?: string; fbclid?: string } | null;
        orderSnapshot?: {
          orderNumber: string;
          customerName: string;
          customerEmail: string;
          customerPhone: string;
          shippingAddress: string;
          totalPaise: number;
          couponCode?: string;
          items: Array<{ name: string; size?: string; quantity: number; lineTotalPaise: number }>;
        };
      };

      const candidate = body.gatewayOrderId || body.cfOrderId || body.orderId || "";
      if (!candidate) return json({ verified: false, error: "Missing orderId" }, 400);

      const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
      const idemUrl = `https://shophyphen.in/__idempotency/cashfree-verify/${encodeURIComponent(candidate)}`;
      if (edgeCache) {
        const existingHit = await edgeCache.match(idemUrl).catch(() => undefined);
        if (existingHit) {
          const cachedPayload = (await existingHit.json().catch(() => null)) as {
            paymentId?: string;
            cfOrderId?: string;
            paymentMethod?: string;
            amount?: number;
          } | null;
          if (cachedPayload?.paymentId && (!body.verifyOnly || cachedPayload.amount !== undefined)) {
            return json({
              verified: true,
              alreadyConfirmed: true,
              source: "cashfree_proxy",
              paymentId: cachedPayload.paymentId,
              paymentMethod: cachedPayload.paymentMethod,
              amount: cachedPayload.amount,
              cfOrderId: cachedPayload.cfOrderId,
              brevoDispatched: false,
              telegramDispatched: false,
            });
          }
        }
      }

      const verifyCandidates = Array.from(
        new Set(
          [body.gatewayOrderId || "", body.cfOrderId || "", body.orderId || ""]
            .map((s) => String(s).trim())
            .filter(Boolean)
        )
      );

      let matchedPaid = false;
      let resolvedCfOrderId: string | undefined;
      let resolvedPaymentId: string | undefined;
      let resolvedAmount: number | undefined;
      let paymentMethod: string | undefined;
      let rawError: string | undefined;

      for (const id of verifyCandidates) {
        const proxyRes = await fetch("https://myinternships.online/api/payment/cashfree-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: id }),
        });
        const proxyData = (await proxyRes.json().catch(() => null)) as {
          success?: boolean;
          orderId?: string;
          paymentId?: string;
          amount?: number;
          paymentMethod?: string;
          error?: string;
        } | null;

        if (proxyData?.error) rawError = proxyData.error;
        if (proxyRes.ok && proxyData?.success) {
          matchedPaid = true;
          resolvedPaymentId = proxyData.paymentId ? String(proxyData.paymentId) : undefined;
          paymentMethod = proxyData.paymentMethod ? String(proxyData.paymentMethod) : undefined;
          if (typeof proxyData.amount === "number") {
            resolvedAmount = proxyData.amount;
          }
          break;
        }
      }

      if (!matchedPaid) {
        return json(
          {
            verified: false,
            source: "cashfree_proxy",
            orderStatus: "PENDING",
            error: rawError || "Payment not confirmed yet with Cashfree proxy.",
          },
          400
        );
      }

      const finalPaymentId = resolvedPaymentId || body.paymentId || `CF_${candidate}`;
      if (edgeCache) {
        ctx.waitUntil(
          edgeCache.put(
            idemUrl,
            new Response(
              JSON.stringify({
                paymentId: finalPaymentId,
                cfOrderId: resolvedCfOrderId,
                paymentMethod,
                amount: resolvedAmount,
              }),
              { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=86400" } }
            )
          )
        );
      }
      const snap = body.verifyOnly ? undefined : body.orderSnapshot;
      let brevoSent = false;
      let telegramSent = false;

      if (snap && snap.customerEmail) {
        const emailDoc = buildOrderConfirmationEmail({
          orderNumber: snap.orderNumber,
          customerName: snap.customerName,
          totalPaise: snap.totalPaise,
          items: snap.items,
          shippingAddress: snap.shippingAddress,
          paymentId: finalPaymentId,
          couponCode: snap.couponCode,
        });

        const brevoResult = await sendBrevoEmail(env, {
          to: [{ email: snap.customerEmail, name: snap.customerName }],
          subject: emailDoc.subject,
          htmlContent: emailDoc.htmlContent,
          textContent: emailDoc.textContent,
          tag: "order-confirmation",
          entityRefId: snap.orderNumber,
          transactionalDirect: true,
        });
        brevoSent = brevoResult.ok;

        const tgResult = await sendTelegram(
          env,
          [
            "🟢 3. PAYMENT SUCCESSFUL (100% PREPAID) 🟢",
            "------------------------------",
            `Order ID: #${snap.orderNumber}`,
            `Payment ID: ${finalPaymentId}`,
            "Status: ✅ 100% PAID & VERIFIED (Cashfree via myinternships.online)",
            "Courier Note: COLLECT ₹0 CASH ON DELIVERY",
            "",
            `👤 ${snap.customerName} • ${snap.customerPhone} • ${snap.customerEmail}`,
            `📍 ${snap.shippingAddress}`,
            `🌐 IP: ${geo.ip} (${geo.city}, ${geo.isp})`,
            "",
            "📦 Items:",
            ...snap.items.map((i) => `• ${i.quantity}x ${i.name}${i.size ? ` (${i.size})` : ""} - ${formatINR(i.lineTotalPaise)}`),
            "",
            `💰 Paid Online: ${formatINR(snap.totalPaise)}`,
            `📧 Brevo Email: ${brevoSent ? `Sent to ${snap.customerEmail}` : "Skipped/Failed"}`,
            `⏰ Time: ${formatIST()}`,
            "------------------------------",
          ].join("\n"),
          false
        );
        telegramSent = tgResult.ok;

        if (body.attribution) {
          ctx.waitUntil(
            sendTelegram(
              env,
              `🚨💰 META ADS SALE CONVERTED! 💰🚨\nOrder: #${snap.orderNumber}\nPaid Online: ${formatINR(
                snap.totalPaise
              )}\nSource: ${body.attribution.utmSource || "Paid"} / ${body.attribution.utmCampaign || "-"}\nLocation: ${
                geo.city
              }, ${geo.region}`,
              true
            )
          );
        }
      }

      return json({
        verified: true,
        source: "cashfree_proxy",
        paymentId: finalPaymentId,
        paymentMethod,
        amount: resolvedAmount,
        cfOrderId: resolvedCfOrderId,
        brevoDispatched: brevoSent,
        telegramDispatched: telegramSent,
      });
    }

    if (pathname === "/api/coupons/validate" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        code?: string;
        subtotalPaise?: number;
        customerEmail?: string;
      };
      const cleanCode = (body.code || "").trim().toUpperCase();
      const subtotalPaise = Math.max(0, Number(body.subtotalPaise || 0));
      if (!cleanCode) return json({ valid: false, error: "Enter a coupon code." }, 400);

      const fsCoupon = await fetchPublicFirestoreCoupon(env, cleanCode);
      const coupon = fsCoupon || BUILTIN_COUPONS.find((c) => c.code === cleanCode) || null;
      if (!coupon) {
        return json({ valid: false, error: "Coupon code not found." }, 404);
      }
      if (!coupon.isActive) {
        return json({ valid: false, error: "Coupon is inactive." }, 400);
      }
      if (coupon.used) {
        return json({ valid: false, error: "This voucher has already been redeemed." }, 400);
      }
      if (
        coupon.assignedEmail &&
        body.customerEmail &&
        coupon.assignedEmail.trim().toLowerCase() !== body.customerEmail.trim().toLowerCase()
      ) {
        return json({ valid: false, error: "This voucher is locked to another email address." }, 400);
      }
      if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
        return json({ valid: false, error: "Coupon has expired." }, 400);
      }
      if (subtotalPaise < coupon.minOrderPaise) {
        return json(
          { valid: false, error: `Minimum order of ${formatINR(coupon.minOrderPaise)} required.` },
          400
        );
      }

      let discountPaise =
        coupon.type === "percentage"
          ? Math.round((subtotalPaise * coupon.value) / 100)
          : coupon.value;
      discountPaise = Math.min(discountPaise, Math.round(subtotalPaise * 0.35));
      if (coupon.maxDiscountPaise && discountPaise > coupon.maxDiscountPaise) {
        discountPaise = coupon.maxDiscountPaise;
      }
      discountPaise = Math.min(discountPaise, subtotalPaise);

      return json({ valid: true, coupon, discountPaise });
    }

    if (pathname === "/api/welcome-popup" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        email?: string;
        skinGoal?: string;
        page?: string;
        visitorId?: string;
        userAgentSummary?: string;
      };
      const cleanEmail = String(body.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return json({ ok: false, error: "Please enter a valid email address." }, 400);
      }

      const supportEmail = env.BREVO_SUPPORT_EMAIL || env.BREVO_SENDER_EMAIL || "care@shophyphen.in";
      const cleanGoal = body.skinGoal ? String(body.skinGoal).trim().slice(0, 80) : undefined;
      const emailDoc = buildWelcomePrivilegeEmail({
        skinGoal: cleanGoal,
        code: "WELCOME10",
        supportEmail,
      });

      const tgLines = [
        "✨ HYPHEN SKINCARE — WELCOME POPUP LEAD",
        "------------------------------",
        `📧 Email: ${cleanEmail}`,
        "🎟️ Code Issued: WELCOME10 (10% Off + Free Pan-India Delivery)",
        cleanGoal ? `🧴 Skin Goal: ${cleanGoal}` : "",
        `📍 Location: ${geo.city}, ${geo.region}, ${geo.country} (PIN: ${geo.zip || "-"})`,
        `🌐 IP: ${geo.ip} | ISP: ${geo.isp}`,
        `📱 Device: ${geo.deviceSummary}${body.userAgentSummary ? ` (${body.userAgentSummary})` : ""}`,
        `📄 Page: ${body.page || "/"}`,
        body.visitorId ? `🆔 Visitor ID: ${body.visitorId}` : "",
        `⏰ Time: ${formatIST()}`,
        "------------------------------",
      ]
        .filter(Boolean)
        .join("\n");

      const [brevoRes, tgRes] = await Promise.all([
        sendBrevoEmail(env, {
          to: [{ email: cleanEmail }],
          replyTo: { email: supportEmail, name: env.BREVO_SENDER_NAME || "HYPHEN Care" },
          subject: emailDoc.subject,
          htmlContent: emailDoc.htmlContent,
          textContent: emailDoc.textContent,
          tag: "welcome-popup",
          entityRefId: `welcome_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          transactionalDirect: true,
        }),
        sendTelegram(env, tgLines, false),
      ]);

      return json({
        ok: true,
        code: "WELCOME10",
        emailSent: brevoRes.ok,
        emailError: brevoRes.ok ? undefined : brevoRes.error,
        telegramSent: tgRes.ok,
        message: "WELCOME10 unlocked & sent to your inbox.",
      });
    }

    if (pathname === "/api/newsletter" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as { email?: string };
      const cleanEmail = (body.email || "").trim().toLowerCase();
      if (!cleanEmail.includes("@")) return json({ error: "Invalid email" }, 400);

      await sendTelegram(
        env,
        `✨ NEW NEWSLETTER SUBSCRIBER ✨\nEmail: ${cleanEmail}\nLocation: ${geo.city}, ${geo.region}\nTime: ${formatIST()}`,
        false
      );
      return json({ subscribed: true });
    }

    if (pathname === "/api/admin/recover-cart" && request.method === "POST") {
      const actor = await verifyAdminBearer(request, env);
      if (!actor) return json({ error: "Unauthorized" }, 401);
      const body = (await request.json().catch(() => ({}))) as {
        email?: string;
        phone?: string;
        name?: string;
        subtotalPaise?: number;
        itemsCount?: number;
        couponCode?: string;
      };
      const coupon = body.couponCode || "GLOW10";
      const total = formatINR(body.subtotalPaise || 0);
      let emailSent = false;
      if (body.email && !isSyntheticEmail(body.email)) {
        const res = await sendBrevoEmail(env, {
          to: [{ email: body.email, name: body.name }],
          subject: `Your HYPHEN Skincare bag is saved (${total})`,
          htmlContent: `<div style="padding:24px;font-family:Poppins,Arial,sans-serif;">Hi ${
            body.name || "there"
          },<br/><br/>Complete your HYPHEN bag worth <strong>${total}</strong> using code <strong>${coupon}</strong> at <a href="https://shophyphen.in/checkout/">shophyphen.in/checkout</a>.</div>`,
          textContent: `Complete your HYPHEN bag (${total}) at https://shophyphen.in/checkout/ using code ${coupon}.`,
          tag: "abandoned-cart-recovery",
        });
        emailSent = res.ok;
      }
      const tg = await sendTelegram(
        env,
        `🛒 Manual Cart Recovery by ${actor}\nCustomer: ${body.name || "Visitor"} (${body.email || body.phone || "-"})\nValue: ${total}`,
        false
      );
      return json({ emailSent, telegramSent: tg.ok });
    }

    if (pathname === "/api/admin/send-promo" && request.method === "POST") {
      const actor = await verifyAdminBearer(request, env);
      if (!actor) return json({ error: "Unauthorized" }, 401);
      const body = (await request.json().catch(() => ({}))) as {
        subject?: string;
        bodyText?: string;
        couponCode?: string;
        recipients?: Array<{ email: string; name?: string }>;
      };
      if (!body.subject || !body.bodyText || !Array.isArray(body.recipients) || body.recipients.length === 0) {
        return json({ error: "Invalid promo payload" }, 400);
      }
      const htmlContent = `<div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;">
        <div style="max-width:580px;margin:0 auto;padding:32px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:12px;">
          <p style="font-size:14px;line-height:1.7;color:#121212;">${body.bodyText.replace(/\n/g, "<br/>")}</p>
          ${body.couponCode ? `<div style="margin:18px 0;padding:12px 16px;background:#FAF9F5;border:1px dashed #B89A62;border-radius:8px;">Code: <strong>${body.couponCode}</strong></div>` : ""}
          <p><a href="https://shophyphen.in/shop/" style="display:inline-block;padding:12px 24px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">Shop HYPHEN Skincare →</a></p>
        </div></div>`;
      const result = await sendBrevoBatch(env, {
        recipients: body.recipients,
        subject: body.subject,
        htmlContent,
        textContent: `${body.bodyText}\n${body.couponCode ? `Code: ${body.couponCode}` : ""}\nhttps://shophyphen.in/shop/`,
        tag: "admin-promo-letter",
      });
      return json({ ...result, actor });
    }

    if (pathname === "/api/admin/update-order-status" && request.method === "POST") {
      const actor = await verifyAdminBearer(request, env);
      if (!actor) return json({ error: "Unauthorized" }, 401);
      const body = (await request.json().catch(() => ({}))) as {
        orderId?: string;
        orderNumber?: string;
        customerName?: string;
        customerEmail?: string;
        status?: string;
        courierPartner?: string;
        trackingNumber?: string;
        notifyCustomer?: boolean;
        reason?: string;
      };
      const orderLabel = (body.orderNumber || body.orderId || "").trim();
      const status = (body.status || "").trim();
      if (!orderLabel || !status) {
        return json({ error: "Missing orderId or status" }, 400);
      }

      const readableStatus = status.replace(/_/g, " ").toUpperCase();
      let emailSent = false;
      if (body.notifyCustomer !== false && body.customerEmail && !isSyntheticEmail(body.customerEmail)) {
        const courierHtml = body.courierPartner
          ? `<p style="margin:6px 0;font-size:13px;"><strong>Courier Partner:</strong> ${body.courierPartner}</p>`
          : "";
        const trackingHtml = body.trackingNumber
          ? `<p style="margin:6px 0;font-size:13px;"><strong>Tracking AWB:</strong> <code style="background:#F4F2EC;padding:2px 6px;border-radius:4px;">${body.trackingNumber}</code></p>`
          : "";
        const noteHtml = body.reason
          ? `<p style="margin:8px 0;font-size:13px;color:#4B5563;"><strong>Note:</strong> ${body.reason}</p>`
          : "";
        const res = await sendBrevoEmail(env, {
          to: [{ email: body.customerEmail, name: body.customerName }],
          subject: `Order #${orderLabel} Update: ${readableStatus} — HYPHEN Skincare`,
          htmlContent: `<div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;color:#121212;">
            <div style="max-width:580px;margin:0 auto;padding:30px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:12px;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#B89A62;font-weight:700;">HYPHEN SKINCARE • ORDER STATUS</p>
              <h2 style="margin:0 0 12px;font-size:20px;color:#121212;">Your Order #${orderLabel} is ${readableStatus}</h2>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;">Hi ${body.customerName || "there"}, here is the latest shipping update on your 100% Prepaid HYPHEN order:</p>
              <div style="padding:14px 16px;background:#FAF9F5;border-radius:10px;border:1px solid #E7E4DC;">
                <p style="margin:4px 0;font-size:13px;"><strong>Status:</strong> ${readableStatus}</p>
                ${courierHtml}
                ${trackingHtml}
                ${noteHtml}
              </div>
              <p style="margin:18px 0 0;"><a href="https://shophyphen.in/orders/" style="display:inline-block;padding:11px 22px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">Track Your Order →</a></p>
            </div>
          </div>`,
          textContent: `Hi ${body.customerName || "there"}, your HYPHEN order #${orderLabel} status is now ${readableStatus}.${body.courierPartner ? ` Courier: ${body.courierPartner}.` : ""}${body.trackingNumber ? ` AWB: ${body.trackingNumber}.` : ""} Track at https://shophyphen.in/orders/`,
          tag: "order-status-update",
          entityRefId: orderLabel,
          transactionalDirect: true,
        });
        emailSent = res.ok;
      }

      const tg = await sendTelegram(
        env,
        [
          `📦 ORDER STATUS UPDATED: #${orderLabel}`,
          `Status: ${readableStatus}`,
          body.courierPartner ? `Courier: ${body.courierPartner}` : "",
          body.trackingNumber ? `AWB: ${body.trackingNumber}` : "",
          `Customer Email: ${emailSent ? `Sent (${body.customerEmail})` : "Not sent"}`,
          `Actor: ${actor}`,
        ]
          .filter(Boolean)
          .join("\n"),
        false
      );

      return json({ updated: true, emailSent, telegramSent: tg.ok, actor });
    }

    if (pathname === "/api/cron/abandoned-cart") {
      const processed = await runAbandonedCartCron(env);
      return json({ processed });
    }

    return json({ error: "Not found" }, 404);
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: WorkerContext): Promise<void> {
    ctx.waitUntil(runAbandonedCartCron(env));
  },
};

export default handler;
