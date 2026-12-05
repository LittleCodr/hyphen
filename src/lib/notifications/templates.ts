import { formatINR } from "@/lib/pricing/calculator";
import { formatIST, type ClientGeoInfo } from "@/lib/notifications/geo";

const DEFAULT_STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "HYPHEN Skincare";
const DEFAULT_STORE_URL = process.env.NEXT_PUBLIC_STORE_URL || "https://shophyphen.in";
const DEFAULT_SUPPORT_EMAIL = process.env.BREVO_SUPPORT_EMAIL || "care@letshyphen.com";

export function isSyntheticFallbackEmail(email?: string | null): boolean {
  if (!email) return true;
  const clean = email.trim().toLowerCase();
  if (!clean.includes("@")) return true;
  return (
    clean.endsWith("@customer.shophyphen.in") ||
    clean.endsWith("@customer.yourdomain.com") ||
    clean.endsWith("@customer.namonarayanaghee.store")
  );
}

export interface EmailPayloadResult {
  subject: string;
  htmlContent: string;
  textContent: string;
}

export interface OrderEmailItem {
  name: string;
  size?: string;
  quantity: number;
  lineTotalPaise: number;
}

function renderProgressTrackerHtml(currentStep: "confirmed" | "processing" | "shipped" | "out_for_delivery" | "delivered" | "delivery_failed"): string {
  if (currentStep === "delivery_failed") {
    return `
      <div style="margin:20px 0;padding:16px 18px;background:#FFF5F5;border:1px solid #FEB2B2;border-left:4px solid #E53E3E;border-radius:10px;">
        <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#9B2C2C;">Logistics Network Exception — Undeliverable / Returning to Origin</p>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#742A2A;">
          Our courier partner could not complete delivery. Once the package returns to our hub, a 100% refund to your original payment method will be processed automatically within 14 days.
        </p>
      </div>
    `;
  }

  const steps = [
    { key: "confirmed", label: "Confirmed" },
    { key: "processing", label: "Processing" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" },
  ] as const;

  const activeIdx =
    currentStep === "confirmed"
      ? 0
      : currentStep === "processing"
      ? 1
      : currentStep === "shipped" || currentStep === "out_for_delivery"
      ? 2
      : 3;

  const cells = steps
    .map((st, idx) => {
      const done = idx < activeIdx || (idx === 3 && activeIdx === 3);
      const current = idx === activeIdx && !done;
      const circleBg = done ? "#2e7d32" : current ? "#121212" : "#E5E7EB";
      const circleColor = done || current ? "#FFFFFF" : "#6B7280";
      const subLabel = done
        ? `<div style="font-size:10px;color:#2e7d32;font-weight:700;">DONE</div>`
        : current
        ? `<div style="font-size:10px;color:#B45309;font-weight:700;">IN PROGRESS</div>`
        : `<div style="font-size:10px;color:#9CA3AF;">PENDING</div>`;

      return `
        <td width="25%" align="center" valign="top" style="padding:0 4px;">
          <div style="width:28px;height:28px;line-height:28px;border-radius:50%;background:${circleBg};color:${circleColor};font-size:12px;font-weight:700;margin:0 auto 6px;">
            ${done ? "✓" : idx + 1}
          </div>
          <div style="font-size:11px;font-weight:700;color:#121212;">${st.label}</div>
          ${subLabel}
        </td>
      `;
    })
    .join("");

  return `
    <div style="margin:20px 0;padding:16px 12px;background:#FAF6EF;border-radius:12px;border:1px solid #EAD7BC;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>${cells}</tr>
      </table>
    </div>
  `;
}

export function buildOrderConfirmationEmail(params: {
  orderNumber: string;
  customerName: string;
  totalPaise: number;
  items: OrderEmailItem[];
  shippingAddress: string;
  paymentId?: string;
  couponCode?: string;
}): EmailPayloadResult {
  const trackUrl = `${DEFAULT_STORE_URL}/orders`;
  const rowsHtml = params.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #F0ECE3;font-size:13px;color:#121212;">
          ${i.name}${i.size ? ` (${i.size})` : ""}
        </td>
        <td align="center" style="padding:10px 12px;border-bottom:1px solid #F0ECE3;font-size:13px;color:#121212;">
          ${i.quantity}
        </td>
        <td align="right" style="padding:10px 12px;border-bottom:1px solid #F0ECE3;font-size:13px;font-weight:600;color:#121212;">
          ${formatINR(i.lineTotalPaise)}
        </td>
      </tr>
    `
    )
    .join("");

  const htmlContent = `
  <div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #EAD7BC;border-radius:14px;overflow:hidden;">
      <tr>
        <td style="padding:24px 28px;background:linear-gradient(135deg,#075B43,#064635);border-bottom:4px solid #D8F151;">
          <table role="presentation" cellspacing="0" cellpadding="0"><tr>
            <td style="padding-right:12px;"><img src="${DEFAULT_STORE_URL}/icon-192x192.png" alt="HYPHEN" width="28" height="28" style="display:block;border-radius:7px;" /></td>
            <td style="font-size:18px;font-weight:800;letter-spacing:0.18em;color:#FFFFFF;text-transform:uppercase;">${DEFAULT_STORE_NAME}</td>
          </tr></table>
          <div style="margin-top:6px;font-size:12px;color:#D8F151;letter-spacing:0.06em;">100% Vegan • Science-Backed Everyday Skincare</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 8px;font-size:22px;color:#121212;">Order Confirmed, ${params.customerName}!</h1>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#4B5563;">
            Thank you for choosing HYPHEN. Your prepaid order has been confirmed and is entering priority dispatch preparation.
          </p>

          <div style="padding:18px;background:linear-gradient(180deg,#FFFDF9,#FCFAF5);border:1px solid #EAD7BC;border-radius:12px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td>
                  <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#6B7280;letter-spacing:0.08em;">Order Reference</div>
                  <div style="margin-top:4px;font-family:monospace;font-size:16px;font-weight:700;color:#121212;">#${params.orderNumber}</div>
                  ${params.paymentId ? `<div style="margin-top:4px;font-size:11px;color:#6B7280;">Cashfree Ref: ${params.paymentId}</div>` : ""}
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

          ${
            params.couponCode
              ? `<div style="margin-top:14px;padding:12px 16px;background:#FFFDF8;border:2px dashed #B89A62;border-radius:10px;font-size:13px;color:#121212;">Coupon Applied: <strong style="font-family:monospace;">${params.couponCode}</strong></div>`
              : ""
          }

          ${renderProgressTrackerHtml("confirmed")}

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #F0ECE3;border-radius:10px;overflow:hidden;">
            <thead>
              <tr style="background:#F8F4EB;">
                <th align="left" style="padding:10px 12px;font-size:11px;text-transform:uppercase;color:#6B7280;">Item</th>
                <th align="center" style="padding:10px 12px;font-size:11px;text-transform:uppercase;color:#6B7280;">Qty</th>
                <th align="right" style="padding:10px 12px;font-size:11px;text-transform:uppercase;color:#6B7280;">Paid</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          <div style="margin-top:18px;padding:14px 16px;background:#FCFAF5;border-radius:10px;border:1px solid #F0ECE3;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#6B7280;">Delivery Address</div>
            <div style="margin-top:4px;font-size:13px;line-height:1.5;color:#121212;">${params.shippingAddress}</div>
          </div>

          <div style="margin-top:24px;text-align:center;">
            <a href="${trackUrl}" style="display:inline-block;padding:13px 26px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
              Track My Order Live →
            </a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#FCFAF5;border-top:1px solid #F0ECE3;font-size:12px;color:#6B7280;text-align:center;">
          Need help? Reply or email <a href="mailto:${DEFAULT_SUPPORT_EMAIL}" style="color:#075B43;font-weight:600;">${DEFAULT_SUPPORT_EMAIL}</a>
        </td>
      </tr>
    </table>
  </div>`;

  const textContent = [
    `Order Confirmed #${params.orderNumber}`,
    `Hi ${params.customerName},`,
    `Thank you for your prepaid HYPHEN order. Amount Paid: ${formatINR(params.totalPaise)} (₹0.00 due at delivery).`,
    params.paymentId ? `Payment Ref: ${params.paymentId}` : "",
    "",
    "Items:",
    ...params.items.map(
      (i) => `- ${i.quantity}x ${i.name} (${i.size || ""}): ${formatINR(i.lineTotalPaise)}`
    ),
    "",
    `Delivery Address: ${params.shippingAddress}`,
    `Track Order: ${trackUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    subject: `Order Confirmed #${params.orderNumber} — Paid Online`,
    htmlContent,
    textContent,
  };
}

export function buildOrderStatusEmail(params: {
  orderNumber: string;
  customerName: string;
  status: "processing" | "shipped" | "out_for_delivery" | "delivery_failed" | "delivered";
  courierPartner?: string;
  trackingNumber?: string;
  note?: string;
}): EmailPayloadResult {
  const trackUrl = `${DEFAULT_STORE_URL}/orders`;

  const bannerMap = {
    processing: {
      bg: "#FFFDF8",
      border: "#B89A62",
      title: "In Preparation & Fresh Packing",
      subject: `[Preparing] Order #${params.orderNumber}`,
      body: "Your skincare order is being carefully packed at our warehouse and will be handed over to our courier partner shortly.",
    },
    shipped: {
      bg: "#EBF8FF",
      border: "#3182CE",
      title: "Dispatched & On Its Way",
      subject: `[Shipped] Order #${params.orderNumber}${params.courierPartner ? ` via ${params.courierPartner}` : ""}`,
      body: `Great news! Your prepaid order has been shipped${params.courierPartner ? ` via ${params.courierPartner}` : ""}.`,
    },
    out_for_delivery: {
      bg: "#FEFCBF",
      border: "#D69E2E",
      title: "☀️ Scheduled for Delivery Today",
      subject: `[Out for Delivery] Order #${params.orderNumber}`,
      body: "Your package is out for delivery today. Remember: this order is 100% Prepaid (₹0.00 cash payable to courier).",
    },
    delivery_failed: {
      bg: "#FFF5F5",
      border: "#E53E3E",
      title: "Delivery Exception Notice",
      subject: `[Delivery Update] Action Regarding Order #${params.orderNumber}`,
      body: "Our courier reported an unsuccessful delivery attempt. If returned to origin, a full 100% refund will be issued within 14 days.",
    },
    delivered: {
      bg: "#F0FFF4",
      border: "#38A169",
      title: "✓ Successfully Delivered",
      subject: `[Delivered] Order #${params.orderNumber}`,
      body: "Your HYPHEN order has been delivered! Enjoy your daily skincare ritual.",
    },
  };

  const b = bannerMap[params.status];
  const htmlContent = `
  <div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #EAD7BC;border-radius:14px;overflow:hidden;">
      <tr>
        <td style="padding:22px 28px;background:linear-gradient(135deg,#075B43,#064635);border-bottom:4px solid #D8F151;">
          <table role="presentation" cellspacing="0" cellpadding="0"><tr>
            <td style="padding-right:10px;"><img src="${DEFAULT_STORE_URL}/icon-192x192.png" alt="HYPHEN" width="24" height="24" style="display:block;border-radius:6px;" /></td>
            <td style="font-size:17px;font-weight:800;letter-spacing:0.16em;color:#FFFFFF;">${DEFAULT_STORE_NAME}</td>
          </tr></table>
        </td>
      </tr>
      <tr>
        <td style="padding:26px 28px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#6B7280;">ORDER #${params.orderNumber}</p>
          <h1 style="margin:0 0 14px;font-size:20px;color:#121212;">Hi ${params.customerName}, ${b.title}</h1>
          <div style="padding:14px 16px;background:${b.bg};border-left:4px solid ${b.border};border-radius:8px;font-size:14px;line-height:1.6;color:#121212;">
            ${b.body}
            ${
              params.trackingNumber
                ? `<div style="margin-top:8px;font-size:13px;"><strong>AWB Tracking:</strong> <span style="font-family:monospace;">${params.trackingNumber}</span></div>`
                : ""
            }
            ${params.note ? `<div style="margin-top:6px;font-size:13px;color:#4B5563;">Note: ${params.note}</div>` : ""}
          </div>
          ${renderProgressTrackerHtml(params.status)}
          <div style="margin-top:20px;text-align:center;">
            <a href="${trackUrl}" style="display:inline-block;padding:12px 24px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
              View Order Status →
            </a>
          </div>
        </td>
      </tr>
    </table>
  </div>`;

  const textContent = `${b.subject}\nHi ${params.customerName},\n${b.body}\n${
    params.trackingNumber ? `AWB Tracking: ${params.trackingNumber}\n` : ""
  }Track: ${trackUrl}`;

  return { subject: b.subject, htmlContent, textContent };
}

export function buildContactCopyEmail(params: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  orderId?: string;
  message: string;
  geo?: ClientGeoInfo;
}): EmailPayloadResult {
  const htmlContent = `
  <div style="max-width:600px;margin:0 auto;padding:24px;background:#FFFFFF;font-family:Poppins,Arial,sans-serif;color:#121212;">
    <h2 style="margin:0 0 14px;color:#075B43;">New Customer Support Inquiry</h2>
    <p style="margin:4px 0;font-size:13px;"><strong>Name:</strong> ${params.name}</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Email:</strong> ${params.email}</p>
    ${params.phone ? `<p style="margin:4px 0;font-size:13px;"><strong>Phone:</strong> ${params.phone}</p>` : ""}
    <p style="margin:4px 0;font-size:13px;"><strong>Subject:</strong> ${params.subject}</p>
    ${params.orderId ? `<p style="margin:4px 0;font-size:13px;"><strong>Order ID:</strong> #${params.orderId}</p>` : ""}
    ${
      params.geo
        ? `<p style="margin:4px 0;font-size:13px;"><strong>Location/IP:</strong> ${params.geo.city}, ${params.geo.region} (${params.geo.ip}) • ${params.geo.deviceSummary}</p>`
        : ""
    }
    <blockquote style="margin:18px 0;padding:14px 18px;background:#FAF8F5;border-left:4px solid #075B43;font-size:14px;line-height:1.6;">
      ${params.message.replace(/\n/g, "<br/>")}
    </blockquote>
  </div>`;

  const textContent = `Contact Inquiry from ${params.name} (${params.email})\nSubject: ${params.subject}\n${
    params.orderId ? `Order: #${params.orderId}\n` : ""
  }\n${params.message}`;

  return {
    subject: `[Support] ${params.subject} — ${params.name}`,
    htmlContent,
    textContent,
  };
}

export function buildAbandonedCartRecoveryEmail(params: {
  customerName: string;
  subtotalPaise: number;
  couponCode?: string;
}): EmailPayloadResult {
  const checkoutUrl = `${DEFAULT_STORE_URL}/checkout`;
  const htmlContent = `
  <div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;">
    <div style="max-width:580px;margin:0 auto;padding:32px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:12px;">
      <p style="margin:0 0 14px;font-size:15px;color:#121212;">Hi ${params.customerName || "there"},</p>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#374151;">
        We noticed you left skincare essentials worth <strong>${formatINR(params.subtotalPaise)}</strong> in your ${DEFAULT_STORE_NAME} bag.
      </p>
      ${
        params.couponCode
          ? `<div style="margin:18px 0;padding:14px 16px;background:#FAF9F5;border:1px dashed #B89A62;border-radius:8px;font-size:14px;">Use code <strong style="font-family:monospace;">${params.couponCode}</strong> at checkout for instant savings on your prepaid order.</div>`
          : ""
      }
      <p style="margin:18px 0 22px;">
        <a href="${checkoutUrl}" style="display:inline-block;padding:12px 24px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
          Complete My Order →
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#6B7280;">Warm regards,<br/>${DEFAULT_STORE_NAME} Team</p>
    </div>
  </div>`;

  const textContent = `Hi ${params.customerName || "there"}, complete your ${DEFAULT_STORE_NAME} bag (${formatINR(
    params.subtotalPaise
  )}) at ${checkoutUrl}${params.couponCode ? ` with code ${params.couponCode}` : ""}.`;

  return {
    subject: `Your HYPHEN Skincare bag is saved (${formatINR(params.subtotalPaise)})`,
    htmlContent,
    textContent,
  };
}

export function buildPromoLetterEmail(params: {
  customerName?: string;
  subject: string;
  bodyText: string;
  couponCode?: string;
}): EmailPayloadResult {
  const shopUrl = `${DEFAULT_STORE_URL}/shop`;
  const htmlContent = `
  <div style="margin:0;padding:24px 12px;background:#FAF9F5;font-family:Poppins,Arial,sans-serif;">
    <div style="max-width:580px;margin:0 auto;padding:34px 32px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:12px;">
      <p style="margin:0 0 14px;font-size:15px;color:#121212;">Hi ${params.customerName || "there"},</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#374151;">${params.bodyText.replace(/\n/g, "<br/>")}</p>
      ${
        params.couponCode
          ? `<div style="margin:18px 0;padding:14px 16px;background:#FAF9F5;border:1px solid #E7E4DC;border-radius:8px;font-size:14px;">Exclusive Code: <strong style="font-family:monospace;">${params.couponCode}</strong></div>`
          : ""
      }
      <p style="margin:20px 0;">
        <a href="${shopUrl}" style="display:inline-block;padding:12px 24px;background:#121212;color:#D8F151;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
          Shop HYPHEN Skincare →
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#6B7280;">Care Desk, ${DEFAULT_STORE_NAME}</p>
    </div>
  </div>`;

  const textContent = `Hi ${params.customerName || "there"},\n\n${params.bodyText}\n${
    params.couponCode ? `Code: ${params.couponCode}\n` : ""
  }Shop: ${shopUrl}`;

  return {
    subject: params.subject,
    htmlContent,
    textContent,
  };
}

// ─── Telegram Formatters (Prepaid-Only) ───

export function formatCartInitiatedTelegram(params: {
  productTitle: string;
  variantTitle: string;
  qty: number;
  itemPriceRupees: number;
  cartSubtotalRupees: number;
  itemsCount: number;
  visitorId?: string;
  repeatCount?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  fbclid?: string;
  pageUrl?: string;
  screenResolution?: string;
  geo?: Partial<ClientGeoInfo>;
}): string {
  const isRepeat = (params.repeatCount ?? 1) > 1;
  const header = isRepeat
    ? "🔄 CART INITIATED (REPEAT ADDITION) 🔄"
    : "🛒 1. CART INITIATED 🛒";

  return [
    header,
    "------------------------------",
    "A customer added an item to their bag:",
    "",
    `📦 Item: ${params.productTitle} (${params.variantTitle}) (x${params.qty})`,
    `💵 Item Price: Rs. ${params.itemPriceRupees.toFixed(2)}`,
    `💰 Cart Subtotal: Rs. ${params.cartSubtotalRupees.toFixed(2)}`,
    `📊 Total Items in Bag: ${params.itemsCount}`,
    `⏰ Time: ${formatIST()}`,
    "",
    "🌐 Customer Location & Network:",
    `📍 Location: ${params.geo?.city || "Unknown"}, ${params.geo?.region || "IN"}, ${params.geo?.country || "India"} (PIN: ${params.geo?.zip || "N/A"})`,
    `🌐 IP Address: ${params.geo?.ip || "client-direct"}`,
    `🏢 Network/ISP: ${params.geo?.isp || "Client Browser"}`,
    `📱 Device: ${params.geo?.deviceSummary || "Web"} (${params.screenResolution || "responsive"})`,
    "",
    "👤 Visitor Attribution & Repeat Check:",
    `🆔 Visitor ID: ${params.visitorId || "guest"}`,
    `🔄 Cart Activity: ${isRepeat ? `REPEAT ADDITION #${params.repeatCount}` : "✨ 1st time adding to bag (New Visitor)"}`,
    params.utmSource ? `🎯 Traffic Source: ${params.utmSource} / ${params.utmMedium || "-"}` : "",
    params.utmCampaign ? `📢 Campaign: ${params.utmCampaign}` : "",
    params.fbclid ? `🔗 Meta Click (fbclid): ${params.fbclid.slice(0, 18)}...` : "",
    params.pageUrl ? `📄 Page: ${params.pageUrl}` : "",
    "------------------------------",
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatPaymentInitiatedTelegram(params: {
  orderNumber: string;
  gatewayDomain: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  items: Array<{ name: string; size?: string; qty: number; lineTotalRupees: number }>;
  subtotalRupees: number;
  discountRupees: number;
  shippingRupees: number;
  totalRupees: number;
  visitorId?: string;
  geo?: Partial<ClientGeoInfo>;
}): string {
  return [
    "⚡ 2. PREPAID PAYMENT INITIATED ⚡",
    "------------------------------",
    `Order ID: #${params.orderNumber}`,
    "Status: ⏳ PENDING GATEWAY PAYMENT",
    "Payment Method: 100% PREPAID (Cashfree Online)",
    `Gateway Domain: ${params.gatewayDomain}`,
    "",
    "👤 Customer Details:",
    `Name: ${params.customerName}`,
    `Phone: ${params.phone}`,
    `Email: ${params.email}`,
    "",
    "📍 Delivery Address:",
    params.address,
    `${params.city}, ${params.state} ${params.postalCode}`,
    "Country: India",
    "",
    "🌐 Network & Verification:",
    `🌐 IP Address: ${params.geo?.ip || "client-direct"} (${params.geo?.isp || "Direct"})`,
    `📍 IP Location: ${params.geo?.city || "Unknown"}, ${params.geo?.region || "IN"}, ${params.geo?.country || "India"}`,
    `📱 Device: ${params.geo?.deviceSummary || "Web"}`,
    `🆔 Visitor ID: ${params.visitorId || "guest"}`,
    "",
    "📦 Order Items:",
    ...params.items.map(
      (i) => `• ${i.qty}x ${i.name}${i.size ? ` (${i.size})` : ""} - Rs. ${i.lineTotalRupees.toFixed(2)}`
    ),
    "",
    "💰 Pricing Breakdown:",
    `Subtotal: Rs. ${params.subtotalRupees.toFixed(2)}`,
    params.discountRupees > 0 ? `Discount: -Rs. ${params.discountRupees.toFixed(2)}` : "",
    `Shipping: ${params.shippingRupees === 0 ? "FREE" : `Rs. ${params.shippingRupees.toFixed(2)}`}`,
    `👉 Payable Online Now (100% Prepaid): Rs. ${params.totalRupees.toFixed(2)}`,
    `⏰ Time: ${formatIST()}`,
    "------------------------------",
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatPaymentSuccessTelegram(params: {
  orderNumber: string;
  paymentId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  items: Array<{ name: string; size?: string; qty: number; lineTotalRupees: number }>;
  totalRupees: number;
  brevoDispatched: boolean;
  geo?: Partial<ClientGeoInfo>;
}): string {
  return [
    "🟢 3. PAYMENT SUCCESSFUL (100% PREPAID) 🟢",
    "------------------------------",
    `Order ID: #${params.orderNumber}`,
    `Payment ID: ${params.paymentId}`,
    "Status: ✅ 100% PAID & VERIFIED",
    "Payment Mode: 100% PREPAID (Cashfree)",
    "Courier Instruction: COLLECT ₹0 CASH ON DELIVERY",
    "",
    "👤 Customer Details:",
    `Name: ${params.customerName} • ${params.phone} • ${params.email}`,
    `📍 Delivery Address: ${params.address}`,
    `🌐 Verified IP: ${params.geo?.ip || "verified"} (${params.geo?.isp || "Direct"})`,
    "",
    "📦 Order Items:",
    ...params.items.map(
      (i) => `• ${i.qty}x ${i.name}${i.size ? ` (${i.size})` : ""} - Rs. ${i.lineTotalRupees.toFixed(2)}`
    ),
    "",
    "💰 Pricing Summary:",
    `Total Amount: Rs. ${params.totalRupees.toFixed(2)}`,
    `Amount Paid: Rs. ${params.totalRupees.toFixed(2)}`,
    "Doorstep Remaining: Rs. 0.00",
    "",
    `📧 Brevo Confirmation Email: ${params.brevoDispatched ? `Dispatched to ${params.email}` : "Pending / Local-only"}`,
    `⏰ Time: ${formatIST()}`,
    "------------------------------",
  ].join("\n");
}

export function formatContactFormTelegram(params: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  orderId?: string;
  message: string;
  geo?: Partial<ClientGeoInfo>;
}): string {
  return [
    "📩 NEW CONTACT FORM SUBMISSION 📩",
    "------------------------------",
    `👤 Full Name: ${params.name}`,
    `📧 Email: ${params.email}`,
    params.phone ? `📱 Phone: ${params.phone}` : "",
    `🏷️ Subject: ${params.subject}`,
    params.orderId ? `📦 Order ID: #${params.orderId}` : "",
    "",
    "💬 Message:",
    params.message,
    "",
    "🌐 Location & Device:",
    `📍 Location: ${params.geo?.city || "Unknown"}, ${params.geo?.region || "IN"}, ${params.geo?.country || "India"} (PIN: ${params.geo?.zip || "N/A"})`,
    `🌐 IP Address: ${params.geo?.ip || "client"}`,
    `🏢 ISP: ${params.geo?.isp || "Direct"}`,
    `📱 Device: ${params.geo?.deviceSummary || "Web"}`,
    `⏰ Time: ${formatIST()}`,
    "------------------------------",
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatAbandonedCartTelegram(params: {
  name?: string;
  phone?: string;
  email?: string;
  subtotalRupees: number;
  itemsCount: number;
  couponCode?: string;
}): string {
  const digits = (params.phone || "").replace(/\D/g, "").slice(-10);
  const waMsg = encodeURIComponent(
    `Hi ${params.name || "there"}, your HYPHEN skincare bag worth Rs.${params.subtotalRupees.toFixed(0)} is waiting! ${
      params.couponCode ? `Use code ${params.couponCode} at ${DEFAULT_STORE_URL}/checkout` : `Complete checkout at ${DEFAULT_STORE_URL}/checkout`
    }`
  );
  return [
    "🛒 ABANDONED CART ALERT (1h+) 🛒",
    "------------------------------",
    params.name ? `👤 Name: ${params.name}` : "",
    params.email ? `📧 Email: ${params.email}` : "",
    digits ? `📱 Phone: +91 ${digits}` : "",
    `💰 Subtotal: Rs. ${params.subtotalRupees.toFixed(2)} (${params.itemsCount} items)`,
    digits ? `💬 WhatsApp 1-Tap: https://wa.me/91${digits}?text=${waMsg}` : "",
    `⏰ Time: ${formatIST()}`,
    "------------------------------",
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatAdRadarTelegram(params: {
  eventType:
    | "page_visit"
    | "pack_selected"
    | "pincode_checked"
    | "add_to_cart"
    | "checkout_step"
    | "contact_completed"
    | "ad_sale_converted";
  visitorId?: string;
  utmSource?: string;
  utmCampaign?: string;
  fbclid?: string;
  pageUrl?: string;
  detail?: string;
  orderNumber?: string;
  amountRupees?: number;
  geo?: Partial<ClientGeoInfo>;
}): string {
  const titles: Record<typeof params.eventType, string> = {
    page_visit: "👀 NEW AD LINK VISITOR OPENED 👀",
    pack_selected: "📦 AD VISITOR SELECTED VARIANT 📦",
    pincode_checked: "📍 AD VISITOR CHECKED DELIVERY PIN 📍",
    add_to_cart: "🛒 AD VISITOR ADDED TO CART 🛒",
    checkout_step: "⚡ AD VISITOR AT CHECKOUT ⚡",
    contact_completed: "📱 AD VISITOR COMPLETED CONTACT 📱",
    ad_sale_converted: "🚨💰 META ADS SALE CONVERTED! 💰🏆",
  };

  return [
    titles[params.eventType],
    "------------------------------",
    params.orderNumber ? `Order ID: #${params.orderNumber}` : "",
    typeof params.amountRupees === "number" ? `💰 Order Value (Prepaid): Rs. ${params.amountRupees.toFixed(2)}` : "",
    params.detail ? `Details: ${params.detail}` : "",
    `🎯 Traffic Source: ${params.utmSource || "Paid"} / Campaign: ${params.utmCampaign || "-"}`,
    params.fbclid ? `🔗 Meta Click (fbclid): ${params.fbclid.slice(0, 20)}...` : "",
    params.visitorId ? `🆔 Visitor ID: ${params.visitorId}` : "",
    params.pageUrl ? `📄 Page: ${params.pageUrl}` : "",
    `📍 Location: ${params.geo?.city || "Unknown"}, ${params.geo?.region || "IN"} (PIN: ${params.geo?.zip || "N/A"})`,
    `🌐 IP/ISP: ${params.geo?.ip || "client"} (${params.geo?.isp || "Direct"})`,
    `⏰ Time: ${formatIST()}`,
    "------------------------------",
  ]
    .filter(Boolean)
    .join("\n");
}
