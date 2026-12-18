import { NextResponse } from "next/server";
import { PAYU_HASH_ENDPOINT, resolvePayuAmountRupees } from "@/lib/payments/payu-proxy";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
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

    const txnid = String(body.txnid || body.orderId || "").trim();
    if (!txnid) {
      return NextResponse.json({ error: "Missing transaction ID." }, { status: 400 });
    }

    const email = String(body.email || "").trim();
    const amount =
      typeof body.amountPaise === "number" && body.amountPaise > 0
        ? resolvePayuAmountRupees(body.amountPaise, email)
        : String(body.amount || "1.00");

    const cleanPhone = String(body.phone || "").replace(/\D/g, "").slice(-10) || "9999999999";
    const siteOrigin = new URL(req.url).origin;
    const callbackUrl = body.callbackUrl || `${siteOrigin}/api/payments/payu-callback`;

    const proxyRes = await fetch(PAYU_HASH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: body.orderId || txnid,
        txnid,
        amount,
        firstname: String(body.firstname || "Customer").slice(0, 80),
        email,
        phone: cleanPhone,
        productinfo: String(
          body.productinfo || `HYPHEN Skincare Order ${body.orderNumber || txnid}`
        ).slice(0, 100),
        udf1: "shophyphen",
        udf2: body.orderId || txnid,
        userId: body.orderId || txnid,
        udf3: body.orderNumber || "",
        udf4: "shophyphen",
        udf5: "",
      }),
    });

    const data = (await proxyRes.json().catch(() => null)) as Record<string, unknown> | null;
    if (!proxyRes.ok || !data?.hash || !data?.key) {
      return NextResponse.json(
        { error: String(data?.error || "Failed to generate PayU hash from gateway proxy.") },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ...data,
      surl: callbackUrl,
      furl: callbackUrl,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "PayU hash proxy failed." },
      { status: 500 }
    );
  }
}
