import { NextResponse } from "next/server";
import {
  RAZORPAY_CREATE_ORDER_ENDPOINT,
  resolveRazorpayAmountRupees,
} from "@/lib/payments/razorpay-proxy";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      orderId?: string;
      amountPaise?: number;
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
    };

    const orderId = String(body.orderId || "").trim();
    if (!orderId) {
      return NextResponse.json(
        { ok: false, error: "Missing orderId." },
        { status: 400 }
      );
    }

    const email = String(body.customerEmail || "").trim();
    const amountRupees = resolveRazorpayAmountRupees(
      Number(body.amountPaise || 100),
      email
    );
    const phone =
      String(body.customerPhone || "").replace(/\D/g, "").slice(-10) ||
      "9999999999";

    const proxyRes = await fetch(RAZORPAY_CREATE_ORDER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        amount: amountRupees,
        email: email || `${phone}@customer.shophyphen.in`,
        phone,
        name: String(body.customerName || "Customer").slice(0, 80),
      }),
    });

    const data = (await proxyRes.json().catch(() => null)) as {
      key?: string;
      razorpayOrderId?: string;
      amount?: number;
      currency?: string;
      orderId?: string;
      error?: string;
    } | null;

    if (!proxyRes.ok || !data?.key || !data?.razorpayOrderId) {
      return NextResponse.json(
        {
          ok: false,
          error:
            data?.error ||
            "Unable to create Razorpay order on octopusperfume.in proxy.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      key: data.key,
      razorpayOrderId: data.razorpayOrderId,
      amount: data.amount,
      currency: data.currency || "INR",
      orderId: data.orderId || orderId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Razorpay proxy order initialization failed.",
      },
      { status: 500 }
    );
  }
}
