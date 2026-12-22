import { NextResponse } from "next/server";
import { z } from "zod";
import { createCashfreeOrderDirect } from "@/lib/payments/cashfree-server";

const createOrderSchema = z.object({
  orderId: z.string().min(1),
  orderNumber: z.string().optional(),
  gatewayOrderId: z.string().min(1),
  amountPaise: z.number().int().positive(),
  customerName: z.string().min(1),
  customerEmail: z.string().email().optional().or(z.literal("")),
  customerPhone: z.string().min(10),
  returnUrl: z.string().url(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ?? "Invalid Cashfree order payload.",
        },
        { status: 400 }
      );
    }

    const appId = process.env.CASHFREE_APP_ID;
    const secretKey = process.env.CASHFREE_SECRET_KEY;
    if (!appId || !secretKey) {
      return NextResponse.json(
        {
          ok: false,
          error: "Cashfree credentials are not configured on this server.",
        },
        { status: 503 }
      );
    }

    const result = await createCashfreeOrderDirect({
      appId,
      secretKey,
      envMode: process.env.CASHFREE_ENV,
      gatewayOrderId: parsed.data.gatewayOrderId,
      orderNumber: parsed.data.orderNumber,
      amountPaise: parsed.data.amountPaise,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail || "",
      customerPhone: parsed.data.customerPhone,
      returnUrl: parsed.data.returnUrl,
    });

    if (!result.ok) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Cashfree order initialization failed.",
      },
      { status: 500 }
    );
  }
}
