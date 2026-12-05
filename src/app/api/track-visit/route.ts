import { NextResponse } from "next/server";
import { dispatchTelegram } from "@/lib/notifications/dispatch";
import { resolveClientGeo } from "@/lib/notifications/geo";
import { formatAdRadarTelegram } from "@/lib/notifications/templates";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      eventType?:
        | "page_visit"
        | "pack_selected"
        | "pincode_checked"
        | "add_to_cart"
        | "checkout_step"
        | "ad_sale_converted";
      visitorId?: string;
      utmSource?: string;
      utmCampaign?: string;
      fbclid?: string;
      pageUrl?: string;
      detail?: string;
      orderNumber?: string;
      amountRupees?: number;
    };

    const geo = await resolveClientGeo(req);
    const text = formatAdRadarTelegram({
      eventType: body.eventType || "page_visit",
      visitorId: body.visitorId,
      utmSource: body.utmSource,
      utmCampaign: body.utmCampaign,
      fbclid: body.fbclid,
      pageUrl: body.pageUrl,
      detail: body.detail,
      orderNumber: body.orderNumber,
      amountRupees: body.amountRupees,
      geo,
    });

    const ok = await dispatchTelegram(text, true);
    return NextResponse.json({ tracked: ok });
  } catch {
    return NextResponse.json({ tracked: false }, { status: 200 });
  }
}
