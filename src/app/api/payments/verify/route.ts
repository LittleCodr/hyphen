import { NextResponse } from "next/server";
import {
  getOrderById,
  reserveAndCommitStock,
  saveOrder,
} from "@/lib/firestore/repository";
import {
  canTransitionOrderStatus,
  createOrderStatusEvent,
} from "@/lib/commerce/order-state-machine";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";
import { paymentVerifySchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = paymentVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      parsed.data;

    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.payment.providerOrderId !== razorpayOrderId) {
      return NextResponse.json(
        { error: "Payment order mismatch." },
        { status: 400 }
      );
    }

    const isValid = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!isValid) {
      if (canTransitionOrderStatus(order.status, "payment_failed")) {
        order.status = "payment_failed";
        order.payment.status = "failed";
        order.statusHistory.push(
          createOrderStatusEvent({
            fromStatus: order.status,
            toStatus: "payment_failed",
            actor: "payment_gateway",
            source: "payment_verify",
            reason: "HMAC signature verification failed.",
          })
        );
        order.updatedAt = new Date().toISOString();
        await saveOrder(order);
        for (const item of order.items) {
          await reserveAndCommitStock(
            item.productId,
            item.variantId,
            item.quantity,
            "release"
          );
        }
      }
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // Idempotent confirmation if already paid/confirmed
    if (order.status === "confirmed" || order.status === "paid") {
      return NextResponse.json({ verified: true, order });
    }

    const prevStatus = order.status;
    order.status = "confirmed";
    order.payment.providerPaymentId = razorpayPaymentId;
    order.payment.status = "captured";
    order.statusHistory.push(
      createOrderStatusEvent({
        fromStatus: prevStatus,
        toStatus: "confirmed",
        actor: "payment_gateway",
        source: "payment_verify",
        reason: `Verified payment ${razorpayPaymentId}.`,
      })
    );
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);

    for (const item of order.items) {
      await reserveAndCommitStock(
        item.productId,
        item.variantId,
        item.quantity,
        "commit"
      );
    }

    return NextResponse.json({ verified: true, order });
  } catch {
    return NextResponse.json(
      { error: "Payment verification error." },
      { status: 500 }
    );
  }
}
