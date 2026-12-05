import { NextResponse } from "next/server";
import { z } from "zod";
import { getCouponByCode } from "@/lib/firestore/repository";
import { calculateCouponDiscountPaise } from "@/lib/pricing/calculator";

const reqSchema = z.object({
  code: z.string().min(1),
  subtotalPaise: z.number().int().nonnegative(),
  customerEmail: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, error: "Invalid coupon request." },
        { status: 400 }
      );
    }

    const coupon = await getCouponByCode(parsed.data.code);
    if (!coupon) {
      return NextResponse.json(
        { valid: false, error: "Coupon code not found." },
        { status: 404 }
      );
    }

    const { discountPaise, reason } = calculateCouponDiscountPaise(
      parsed.data.subtotalPaise,
      coupon,
      parsed.data.customerEmail
    );

    if (reason) {
      return NextResponse.json({ valid: false, error: reason }, { status: 400 });
    }

    return NextResponse.json({ valid: true, coupon, discountPaise });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Unable to validate coupon." },
      { status: 500 }
    );
  }
}
