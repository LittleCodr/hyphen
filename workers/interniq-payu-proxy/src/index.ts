export interface Env {
  PAYU_KEY: string;
  PAYU_SALT: string;
  PAYU_CLIENT_ID?: string;
  PAYU_CLIENT_SECRET?: string;
}

const PAYU_ACTION_URL = "https://secure.payu.in/_payment";
const PAYU_INFO_URL = "https://info.payu.in/merchant/postservice.php?form=2";
const PROXY_ORIGIN = "https://interniq.org";
const DEFAULT_STORE_ORIGIN = "https://shophyphen.in";

const ALLOWED_RETURN_ORIGINS = new Set([
  "https://shophyphen.in",
  "https://www.shophyphen.in",
  "https://thesouledstore.online",
  "https://www.thesouledstore.online",
  "https://myinternships.online",
  "https://www.myinternships.online",
  "https://internshipshub.in",
  "https://www.internshipshub.in",
  "https://namonarayanaghee.com",
  "https://www.namonarayanaghee.com",
  "https://namonarayanaghee.store",
  "https://www.namonarayanaghee.store",
  "https://elvishyadav.pages.dev",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
]);

const ADMIN_TEST_EMAILS = new Set([
  "littlecodr@gmail.com",
  "hurkinds@gmail.com",
]);

interface BrandMeta {
  tag: string;
  badge: string;
  title: string;
  accentHex: string;
  defaultOrigin: string;
  defaultSuccessPath: string;
  defaultCancelPath: string;
  defaultEmailDomain: string;
  defaultProduct: string;
}

const BRAND_META: Record<string, BrandMeta> = {
  shophyphen: {
    tag: "shophyphen",
    badge: "HYPHEN™ ENCRYPTED PAY",
    title: "Securing HYPHEN Payment | PayU Gateway",
    accentHex: "#D8F151",
    defaultOrigin: "https://shophyphen.in",
    defaultSuccessPath: "/checkout/success/",
    defaultCancelPath: "/checkout/",
    defaultEmailDomain: "customer.shophyphen.in",
    defaultProduct: "HYPHEN Skincare Order",
  },
  thesouledstore: {
    tag: "thesouledstore",
    badge: "THE SOULED STORE™ PAY",
    title: "Securing The Souled Store Order | PayU",
    accentHex: "#10B981",
    defaultOrigin: "https://thesouledstore.online",
    defaultSuccessPath: "/checkout/success",
    defaultCancelPath: "/checkout",
    defaultEmailDomain: "customer.thesouledstore.online",
    defaultProduct: "The Souled Store Order",
  },
  myinternships: {
    tag: "myinternships",
    badge: "MYINTERNSHIPS™ PAY",
    title: "Securing Application | PayU Gateway",
    accentHex: "#10B981",
    defaultOrigin: "https://myinternships.online",
    defaultSuccessPath: "/thank-you",
    defaultCancelPath: "/thank-you",
    defaultEmailDomain: "candidate.myinternships.online",
    defaultProduct: "MyInternships Priority Pass",
  },
  internshipshub: {
    tag: "internshipshub",
    badge: "INTERNSHIPSHUB™ PAY",
    title: "Securing Registration | PayU Gateway",
    accentHex: "#10B981",
    defaultOrigin: "https://internshipshub.in",
    defaultSuccessPath: "/payment-success",
    defaultCancelPath: "/payment-success",
    defaultEmailDomain: "candidate.internshipshub.in",
    defaultProduct: "InternshipsHub Registration",
  },
  namonarayanaghee: {
    tag: "namonarayanaghee",
    badge: "NAMO NARAYANA™ ENCRYPTED PAY",
    title: "Securing Namo Narayana Payment | PayU Gateway",
    accentHex: "#4B2029",
    defaultOrigin: "https://namonarayanaghee.com",
    defaultSuccessPath: "/checkout/success",
    defaultCancelPath: "/checkout",
    defaultEmailDomain: "customer.namonarayanaghee.com",
    defaultProduct: "Namo Narayana A2 Gir Cow Ghee",
  },
};

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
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

function sanitizePipeField(val: unknown, maxLen = 120): string {
  return String(val ?? "")
    .replace(/[\r\n|]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveBrandMeta(brandOrSource?: string | null, returnUrlOrOrigin?: string | null): BrandMeta {
  const hint = `${brandOrSource || ""} ${returnUrlOrOrigin || ""}`.toLowerCase();
  if (hint.includes("souled")) return BRAND_META.thesouledstore;
  if (hint.includes("myinternships")) return BRAND_META.myinternships;
  if (hint.includes("internshipshub") || hint.includes("masai") || hint.includes("ihub")) {
    return BRAND_META.internshipshub;
  }
  if (hint.includes("namonarayana") || hint.includes("elvishyadav")) {
    return BRAND_META.namonarayanaghee;
  }
  return BRAND_META.shophyphen;
}

function resolveSafeReturnUrl(
  candidateUrl?: string | null,
  candidateOrigin?: string | null,
  brandMeta?: BrandMeta
): string {
  const meta = brandMeta || BRAND_META.shophyphen;

  for (const raw of [candidateUrl, candidateOrigin]) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if (ALLOWED_RETURN_ORIGINS.has(parsed.origin)) {
        const cleanPath =
          parsed.pathname && parsed.pathname !== "/"
            ? parsed.pathname.replace(/[^a-zA-Z0-9/_-]/g, "")
            : meta.defaultSuccessPath;
        return `${parsed.origin}${cleanPath}`;
      }
    } catch {
      // ignore invalid URL
    }
  }

  return `${meta.defaultOrigin || DEFAULT_STORE_ORIGIN}${meta.defaultSuccessPath}`;
}

function resolveAmountString(rawAmount: unknown, rawAmountPaise: unknown, email: string): string {
  if (email && ADMIN_TEST_EMAILS.has(email.trim().toLowerCase())) {
    return "1.00";
  }
  if (typeof rawAmountPaise === "number" && Number.isFinite(rawAmountPaise) && rawAmountPaise >= 100) {
    return Math.max(1, rawAmountPaise / 100).toFixed(2);
  }
  const num = Number(rawAmount);
  if (Number.isFinite(num) && num >= 1) {
    return num.toFixed(2);
  }
  return "1.00";
}

async function sha512Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-512", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function createCallbackProof(env: Env, txnid: string, paymentId: string): Promise<string> {
  return sha256Hex(`${env.PAYU_SALT.trim()}|PAYU_VERIFIED|${txnid}|${paymentId}`);
}

async function buildSignedPayuPayload(env: Env, input: {
  txnid: string;
  orderId?: string;
  orderNumber?: string;
  plan?: string;
  from?: string;
  brand?: string;
  source?: string;
  amount?: unknown;
  amountPaise?: unknown;
  firstname?: string;
  email?: string;
  phone?: string;
  productinfo?: string;
  returnUrl?: string;
  returnOrigin?: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
}) {
  const key = env.PAYU_KEY.trim();
  const salt = env.PAYU_SALT.trim();

  const meta = resolveBrandMeta(
    input.brand || input.source || input.udf1,
    input.returnUrl || input.returnOrigin || input.udf5
  );

  const txnid = sanitizePipeField(input.txnid, 40);
  const phone = String(input.phone ?? "").replace(/\D/g, "").slice(-10) || "9999999999";
  const rawEmail = sanitizePipeField(input.email, 100);
  const email = rawEmail && rawEmail.includes("@") ? rawEmail : `${phone}@${meta.defaultEmailDomain}`;
  const firstname = sanitizePipeField(input.firstname || "Customer", 60) || "Customer";
  const productinfo =
    sanitizePipeField(
      input.productinfo || `${meta.defaultProduct} ${input.orderNumber || txnid}`,
      100
    ) || meta.defaultProduct;
  const amount = resolveAmountString(input.amount, input.amountPaise, email);

  const udf1 = sanitizePipeField(input.udf1 || meta.tag, 40) || meta.tag;
  const udf2 = sanitizePipeField(input.udf2 || input.orderId || txnid, 80);
  const udf3 = sanitizePipeField(input.udf3 || input.plan || input.orderNumber || "", 50);
  const udf4 = sanitizePipeField(input.udf4 || input.from || "interniq", 80) || "interniq";
  const udf5 = resolveSafeReturnUrl(
    input.returnUrl || (input.udf5?.startsWith("http") ? input.udf5 : undefined),
    input.returnOrigin,
    meta
  );

  const surl = `${PROXY_ORIGIN}/api/payu/callback`;
  const furl = `${PROXY_ORIGIN}/api/payu/callback`;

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

  const hash = await sha512Hex(hashString);

  return {
    action: PAYU_ACTION_URL,
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    phone,
    surl,
    furl,
    udf1,
    udf2,
    udf3,
    udf4,
    udf5,
    hash,
    service_provider: "payu_paisa",
    brandMeta: meta,
  };
}

async function verifyPayuReverseHash(env: Env, params: Record<string, string>): Promise<boolean> {
  const key = env.PAYU_KEY.trim();
  const salt = env.PAYU_SALT.trim();
  const receivedHash = (params.hash || "").trim().toLowerCase();
  if (!receivedHash) return false;

  const status = params.status || "";
  const txnid = params.txnid || "";
  const amount = params.amount || "";
  const productinfo = params.productinfo || "";
  const firstname = params.firstname || "";
  const email = params.email || "";
  const udf1 = params.udf1 || "";
  const udf2 = params.udf2 || "";
  const udf3 = params.udf3 || "";
  const udf4 = params.udf4 || "";
  const udf5 = params.udf5 || "";
  const additionalCharges = params.additionalCharges || params.additional_charges || "";

  const baseFields = [
    salt,
    status,
    "",
    "",
    "",
    "",
    "",
    udf5,
    udf4,
    udf3,
    udf2,
    udf1,
    email,
    firstname,
    productinfo,
    amount,
    txnid,
    key,
  ];
  const raw = additionalCharges ? [additionalCharges, ...baseFields].join("|") : baseFields.join("|");
  const expected = await sha512Hex(raw);
  return expected === receivedHash;
}

interface PayuVerifyTransaction {
  mihpayid?: string;
  status?: string;
  unmappedstatus?: string;
  txnid?: string;
  amt?: string;
  mode?: string;
  bank_ref_num?: string;
  error_Message?: string;
  field9?: string;
}

async function verifyPayuTransactionApi(env: Env, txnid: string): Promise<{
  verified: boolean;
  orderStatus: string;
  unmappedStatus?: string;
  paymentId?: string;
  paymentMode?: string;
  amount?: number;
  bankRefNum?: string;
  error?: string;
  transaction?: PayuVerifyTransaction;
}> {
  const key = env.PAYU_KEY.trim();
  const salt = env.PAYU_SALT.trim();
  const command = "verify_payment";
  const hash = await sha512Hex(`${key}|${command}|${txnid}|${salt}`);

  const formBody = new URLSearchParams({
    key,
    command,
    var1: txnid,
    hash,
  });

  const res = await fetch(PAYU_INFO_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "application/json, text/plain, */*",
      "User-Agent": "Mozilla/5.0 (compatible; PayU-SDK/1.0)",
    },
    body: formBody.toString(),
  });

  const rawText = await res.text();
  let parsed: {
    status?: number;
    msg?: string;
    transaction_details?: Record<string, PayuVerifyTransaction>;
  } | null = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      verified: false,
      orderStatus: "PARSE_ERROR",
      error: `Invalid PayU response (${res.status})`,
    };
  }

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
  const mihpayid = tx.mihpayid && tx.mihpayid !== "Not Found" ? String(tx.mihpayid) : undefined;

  return {
    verified: Boolean(isSuccess && mihpayid),
    orderStatus: String(tx.status || "UNKNOWN").toUpperCase(),
    unmappedStatus: tx.unmappedstatus || undefined,
    paymentId: mihpayid,
    paymentMode: tx.mode && tx.mode !== "-" ? String(tx.mode) : undefined,
    amount: tx.amt ? Number(tx.amt) : undefined,
    bankRefNum: tx.bank_ref_num || undefined,
    error: isSuccess ? undefined : tx.error_Message || tx.field9 || `PayU status: ${tx.status || "pending"}`,
    transaction: tx,
  };
}

function renderAutoSubmitHtml(
  payload: Awaited<ReturnType<typeof buildSignedPayuPayload>>
): Response {
  const { brandMeta } = payload;
  const hiddenInputs = Object.entries({
    key: payload.key,
    txnid: payload.txnid,
    amount: payload.amount,
    productinfo: payload.productinfo,
    firstname: payload.firstname,
    email: payload.email,
    phone: payload.phone,
    surl: payload.surl,
    furl: payload.furl,
    udf1: payload.udf1,
    udf2: payload.udf2,
    udf3: payload.udf3,
    udf4: payload.udf4,
    udf5: payload.udf5,
    hash: payload.hash,
    service_provider: payload.service_provider,
  })
    .map(
      ([k, v]) =>
        `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(String(v))}" />`
    )
    .join("\n      ");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex,nofollow" />
  <title>${escapeHtml(brandMeta.title)}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #121212;
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 20px;
    }
    .card {
      max-width: 380px;
      width: 100%;
      background: #1a1a1a;
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 24px;
      padding: 32px 24px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    }
    .badge {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 999px;
      border: 1px solid ${brandMeta.accentHex}55;
      background: ${brandMeta.accentHex}1A;
      color: ${brandMeta.accentHex};
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }
    .spinner {
      width: 44px;
      height: 44px;
      margin: 22px auto 16px;
      border: 3px solid rgba(255,255,255,0.14);
      border-top-color: ${brandMeta.accentHex};
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    h1 { margin: 0 0 8px; font-size: 18px; font-weight: 600; }
    p { margin: 0; font-size: 13px; line-height: 1.5; color: rgba(255,255,255,0.72); }
    .btn {
      margin-top: 20px;
      display: inline-block;
      background: ${brandMeta.accentHex};
      color: #121212;
      border: 0;
      border-radius: 999px;
      padding: 11px 22px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${escapeHtml(brandMeta.badge)}</div>
    <div class="spinner"></div>
    <h1>Opening PayU Secure Checkout</h1>
    <p>Preparing UPI, Cards &amp; NetBanking for <strong>&#8377;${escapeHtml(payload.amount)}</strong>...</p>
    <form id="payuAutoForm" method="POST" action="${escapeHtml(payload.action)}" target="_top">
      ${hiddenInputs}
      <noscript>
        <button type="submit" class="btn">Continue to PayU</button>
      </noscript>
    </form>
  </div>
  <script>
    (function () {
      var form = document.getElementById("payuAutoForm");
      if (form) form.submit();
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

const handler = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;

    if (!env.PAYU_KEY || !env.PAYU_SALT) {
      return json({ error: "PayU secrets are not configured on interniq-payu-proxy." }, 500);
    }

    if (pathname === "/api/payu/health" && request.method === "GET") {
      return json({
        ok: true,
        host: url.hostname || "interniq.org",
        gateway: "payu",
        mode: "production",
        keyConfigured: Boolean(env.PAYU_KEY),
        saltConfigured: Boolean(env.PAYU_SALT),
        oauthConfigured: Boolean(env.PAYU_CLIENT_ID && env.PAYU_CLIENT_SECRET),
        supportedBrands: Object.keys(BRAND_META),
      });
    }

    if (pathname === "/api/payu/hash" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const txnid = sanitizePipeField(body.txnid || body.orderId || "", 40);
      if (!txnid) {
        return json({ error: "Missing txnid" }, 400);
      }

      const signed = await buildSignedPayuPayload(env, {
        txnid,
        orderId: typeof body.orderId === "string" ? body.orderId : txnid,
        orderNumber: typeof body.orderNumber === "string" ? body.orderNumber : undefined,
        plan: typeof body.plan === "string" ? body.plan : undefined,
        from: typeof body.from === "string" ? body.from : undefined,
        brand: typeof body.brand === "string" ? body.brand : undefined,
        source: typeof body.source === "string" ? body.source : undefined,
        amount: body.amount,
        amountPaise: typeof body.amountPaise === "number" ? body.amountPaise : undefined,
        firstname: typeof body.firstname === "string" ? body.firstname : undefined,
        email: typeof body.email === "string" ? body.email : undefined,
        phone: typeof body.phone === "string" ? body.phone : undefined,
        productinfo: typeof body.productinfo === "string" ? body.productinfo : undefined,
        returnUrl: typeof body.returnUrl === "string" ? body.returnUrl : undefined,
        returnOrigin: typeof body.returnOrigin === "string" ? body.returnOrigin : undefined,
        udf1: typeof body.udf1 === "string" ? body.udf1 : undefined,
        udf2: typeof body.udf2 === "string" ? body.udf2 : undefined,
        udf3: typeof body.udf3 === "string" ? body.udf3 : undefined,
        udf4: typeof body.udf4 === "string" ? body.udf4 : undefined,
        udf5: typeof body.udf5 === "string" ? body.udf5 : undefined,
      });

      const { brandMeta: _omitted, ...publicPayload } = signed;
      return json(publicPayload);
    }

    if (pathname === "/payu-proxy" || pathname.startsWith("/payu-proxy/")) {
      const sp = url.searchParams;
      const pathBrand = pathname.split("/").filter(Boolean)[1] || "";
      const txnid = sanitizePipeField(
        sp.get("txnid") || sp.get("order_id") || sp.get("orderId") || "",
        40
      );
      if (!txnid) {
        return new Response("Missing txnid", { status: 400 });
      }
      const signed = await buildSignedPayuPayload(env, {
        txnid,
        orderId: sp.get("orderId") || sp.get("uid") || txnid,
        orderNumber: sp.get("orderNumber") || undefined,
        plan: sp.get("plan") || sp.get("udf3") || undefined,
        from: sp.get("from") || sp.get("slug") || sp.get("udf4") || undefined,
        brand: sp.get("brand") || pathBrand || undefined,
        source: sp.get("source") || pathBrand || undefined,
        amount: sp.get("amount"),
        amountPaise: sp.get("amountPaise") ? Number(sp.get("amountPaise")) : undefined,
        firstname: sp.get("firstname") || sp.get("name") || "Customer",
        email: sp.get("email") || "",
        phone: sp.get("phone") || "",
        productinfo: sp.get("productinfo") || undefined,
        returnUrl:
          sp.get("returnUrl") ||
          sp.get("redirectUrl") ||
          (sp.get("udf5")?.startsWith("http") ? sp.get("udf5") || undefined : undefined),
        returnOrigin: sp.get("returnOrigin") || undefined,
        udf1: sp.get("udf1") || undefined,
        udf2: sp.get("udf2") || undefined,
        udf3: sp.get("udf3") || undefined,
        udf4: sp.get("udf4") || undefined,
        udf5: sp.get("udf5") || undefined,
      });

      return renderAutoSubmitHtml(signed);
    }

    if (pathname === "/api/payu/callback") {
      const params: Record<string, string> = {};
      if (request.method === "POST") {
        const contentType = request.headers.get("content-type") || "";
        if (contentType.includes("multipart/form-data")) {
          const fd = await request.formData().catch(() => null);
          if (fd) {
            for (const [k, v] of fd.entries()) params[k] = String(v);
          }
        } else {
          const rawBody = await request.text().catch(() => "");
          const sp = new URLSearchParams(rawBody);
          for (const [k, v] of sp.entries()) params[k] = v;
        }
      } else {
        for (const [k, v] of url.searchParams.entries()) params[k] = v;
      }

      const txnid = params.txnid || params.orderId || "";
      const udf1 = params.udf1 || "";
      const udf2 = params.udf2 || "";
      const udf3 = params.udf3 || "";
      const udf4 = params.udf4 || "";
      const orderId = udf2 || url.searchParams.get("orderId") || txnid;

      const meta = resolveBrandMeta(udf1, params.udf5);
      const returnBase = resolveSafeReturnUrl(params.udf5, params.udf5, meta);
      const returnOrigin = new URL(returnBase).origin;
      const rawStatus = (params.status || params.txnStatus || "").toLowerCase();
      let mihpayid = params.mihpayid || params.payuid || params.payment_id || "";
      let mode = params.mode || "";

      let isVerifiedSuccess = false;
      if (rawStatus === "success" || rawStatus === "paid") {
        const hashOk = await verifyPayuReverseHash(env, params);
        if (hashOk && mihpayid) {
          isVerifiedSuccess = true;
        } else if (txnid) {
          const apiCheck = await verifyPayuTransactionApi(env, txnid);
          if (apiCheck.verified) {
            isVerifiedSuccess = true;
            mihpayid = apiCheck.paymentId || mihpayid;
            mode = apiCheck.paymentMode || mode;
          }
        }
      }

      if (isVerifiedSuccess) {
        const proof = await createCallbackProof(env, txnid, mihpayid);
        const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
        if (edgeCache && txnid && mihpayid) {
          await edgeCache.put(
            `https://interniq.org/__payu_verified/${encodeURIComponent(txnid)}`,
            new Response(
              JSON.stringify({
                verified: true,
                paymentId: mihpayid,
                paymentMode: mode || undefined,
                amount: params.amount ? Number(params.amount) : undefined,
              }),
              { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=86400" } }
            )
          ).catch(() => undefined);
        }

        const dest = new URL(returnBase);
        dest.searchParams.set("orderId", orderId);
        dest.searchParams.set("order_id", txnid);
        dest.searchParams.set("gatewayOrderId", txnid);
        dest.searchParams.set("txnid", txnid);
        dest.searchParams.set("payuid", mihpayid);
        dest.searchParams.set("payment_id", mihpayid);
        if (params.amount) dest.searchParams.set("amount", params.amount);
        if (udf3) dest.searchParams.set("plan", udf3);
        if (udf2) {
          dest.searchParams.set("uid", udf2);
          dest.searchParams.set("id", udf2);
        }
        if (udf4 && udf4 !== "interniq") dest.searchParams.set("from", udf4);
        if (mode) dest.searchParams.set("mode", mode);
        dest.searchParams.set("proof", proof);
        dest.searchParams.set("gateway", "payu");
        dest.searchParams.set("status", "success");
        return Response.redirect(dest.toString(), 303);
      }

      const errMsg =
        params.error_Message ||
        params.field9 ||
        params.error ||
        "PayU payment was cancelled or could not be verified.";

      const returnParsedPath = new URL(returnBase).pathname;
      const cancelPath =
        meta.tag === "myinternships" && udf4 && udf4 !== "interniq"
          ? `/apply/${udf4}`
          : returnParsedPath.includes("/track-order")
            ? "/track-order"
            : meta.defaultCancelPath;
      const failDest = new URL(`${returnOrigin}${cancelPath}`);
      failDest.searchParams.set("orderId", orderId);
      failDest.searchParams.set("txnid", txnid);
      if (udf2) failDest.searchParams.set("uid", udf2);
      if (udf3) failDest.searchParams.set("plan", udf3);
      failDest.searchParams.set("gateway", "payu");
      failDest.searchParams.set("status", "failed");
      failDest.searchParams.set("payment_error", errMsg);
      return Response.redirect(failDest.toString(), 303);
    }

    if (pathname === "/api/payu/verify" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        txnid?: string;
        gatewayOrderId?: string;
        orderId?: string;
        paymentId?: string;
        proof?: string;
      };
      const candidates = Array.from(
        new Set(
          [body.txnid, body.gatewayOrderId, body.orderId]
            .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .map((v) => v.trim())
        )
      );

      if (candidates.length === 0) {
        return json({ success: false, verified: false, error: "Missing txnid or orderId." }, 400);
      }

      // 1. Validate cryptographic callback proof generated after PayU reverse SHA-512 verification
      if (body.proof && body.paymentId) {
        for (const candidate of candidates) {
          const expectedProof = await createCallbackProof(env, candidate, body.paymentId.trim());
          if (expectedProof === body.proof.trim()) {
            return json({
              success: true,
              verified: true,
              is_paid: true,
              order_status: "SUCCESS",
              paymentId: body.paymentId.trim(),
              source: "payu_callback_hash",
            });
          }
        }
      }

      // 2. Check regional verified callback cache on interniq.org
      const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
      if (edgeCache) {
        for (const candidate of candidates) {
          const hit = await edgeCache
            .match(`https://interniq.org/__payu_verified/${encodeURIComponent(candidate)}`)
            .catch(() => undefined);
          if (hit) {
            const cached = (await hit.json().catch(() => null)) as {
              paymentId?: string;
              paymentMode?: string;
              amount?: number;
            } | null;
            if (cached?.paymentId) {
              return json({
                success: true,
                verified: true,
                is_paid: true,
                order_status: "SUCCESS",
                paymentId: cached.paymentId,
                paymentMode: cached.paymentMode,
                amount: cached.amount,
                source: "payu_callback_cache",
              });
            }
          }
        }
      }

      // 3. Direct PayU verify_payment API check
      let lastResult: Awaited<ReturnType<typeof verifyPayuTransactionApi>> | null = null;
      for (const candidate of candidates) {
        const result = await verifyPayuTransactionApi(env, candidate);
        lastResult = result;
        if (result.verified) {
          return json({
            success: true,
            verified: true,
            is_paid: true,
            order_status: result.orderStatus,
            unmappedstatus: result.unmappedStatus,
            paymentId: result.paymentId,
            paymentMode: result.paymentMode,
            amount: result.amount,
            bankRefNum: result.bankRefNum,
            transaction: result.transaction,
          });
        }
      }

      return json(
        {
          success: false,
          verified: false,
          is_paid: false,
          order_status: lastResult?.orderStatus || "NOT_FOUND",
          unmappedstatus: lastResult?.unmappedStatus,
          error: lastResult?.error || "Payment not confirmed yet with PayU.",
        },
        400
      );
    }

    return json({ error: "Not found" }, 404);
  },
};

export default handler;
