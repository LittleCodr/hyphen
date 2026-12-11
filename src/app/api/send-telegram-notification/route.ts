import { NextResponse } from "next/server";
import { dispatchTelegram } from "@/lib/notifications/dispatch";
import { resolveClientGeo } from "@/lib/notifications/geo";
import {
  formatCartInitiatedTelegram,
  formatPaymentInitiatedTelegram,
  formatPaymentSuccessTelegram,
} from "@/lib/notifications/templates";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const type = String(body.type || "");
    const geo = await resolveClientGeo(req);

    let text = "";
    if (type === "cart_initiated") {
      text = formatCartInitiatedTelegram({
        productTitle: String(body.productTitle || "Product"),
        variantTitle: String(body.variantTitle || "Standard"),
        qty: Number(body.qty || 1),
        itemPriceRupees: Number(body.itemPriceRupees || 0),
        cartSubtotalRupees: Number(body.cartSubtotalRupees || 0),
        itemsCount: Number(body.itemsCount || 1),
        visitorId: typeof body.visitorId === "string" ? body.visitorId : undefined,
        repeatCount: Number(body.repeatCount || 1),
        utmSource: typeof body.utmSource === "string" ? body.utmSource : undefined,
        utmMedium: typeof body.utmMedium === "string" ? body.utmMedium : undefined,
        utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign : undefined,
        fbclid: typeof body.fbclid === "string" ? body.fbclid : undefined,
        pageUrl: typeof body.pageUrl === "string" ? body.pageUrl : undefined,
        screenResolution:
          typeof body.screenResolution === "string"
            ? body.screenResolution
            : undefined,
        geo,
      });
    } else if (type === "payment_initiated") {
      text = formatPaymentInitiatedTelegram({
        orderNumber: String(body.orderNumber || ""),
        gatewayDomain: String(body.gatewayDomain || "octopusperfume.in (Razorpay)"),
        customerName: String(body.customerName || "Customer"),
        phone: String(body.phone || ""),
        email: String(body.email || ""),
        address: String(body.address || ""),
        city: String(body.city || ""),
        state: String(body.state || ""),
        postalCode: String(body.postalCode || ""),
        items: Array.isArray(body.items)
          ? (body.items as Array<{
              name: string;
              size?: string;
              qty: number;
              lineTotalRupees: number;
            }>)
          : [],
        subtotalRupees: Number(body.subtotalRupees || 0),
        discountRupees: Number(body.discountRupees || 0),
        shippingRupees: Number(body.shippingRupees || 0),
        totalRupees: Number(body.totalRupees || 0),
        visitorId: typeof body.visitorId === "string" ? body.visitorId : undefined,
        geo,
      });
    } else if (type === "success") {
      text = formatPaymentSuccessTelegram({
        orderNumber: String(body.orderNumber || ""),
        paymentId: String(body.paymentId || ""),
        customerName: String(body.customerName || "Customer"),
        phone: String(body.phone || ""),
        email: String(body.email || ""),
        address: String(body.address || ""),
        items: Array.isArray(body.items)
          ? (body.items as Array<{
              name: string;
              size?: string;
              qty: number;
              lineTotalRupees: number;
            }>)
          : [],
        totalRupees: Number(body.totalRupees || 0),
        brevoDispatched: Boolean(body.brevoDispatched),
        geo,
      });
    } else {
      return NextResponse.json(
        { error: "Unsupported notification type" },
        { status: 400 }
      );
    }

    const ok = await dispatchTelegram(text, false);
    return NextResponse.json({ sent: ok });
  } catch {
    return NextResponse.json({ sent: false }, { status: 200 });
  }
}
