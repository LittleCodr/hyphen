import { NextResponse } from "next/server";
import {
  getOrderByProviderOrderId,
  hasProcessedWebhookEvent,
  markWebhookEventProcessed,
  reserveAndCommitStock,
  saveOrder,
} from "@/lib/firestore/repository";
import { createOrderStatusEvent } from "@/lib/commerce/order-state-machine";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") ?? "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: { id?: string; order_id?: string; status?: string };
        };
      };
    };

    const eventType = payload.event ?? "unknown";
    const paymentEntity = payload.payload?.payment?.entity;
    const eventId = `${eventType}:${paymentEntity?.id ?? rawBody.slice(0, 32)}`;

    if (await hasProcessedWebhookEvent(eventId)) {
      return NextResponse.json({ status: "duplicate_ignored" });
    }

    const providerOrderId = paymentEntity?.order_id;
    if (providerOrderId) {
      const order = await getOrderByProviderOrderId(providerOrderId);
      if (order) {
        if (eventType === "payment.captured" && order.status === "pending_payment") {
          order.status = "confirmed";
          order.payment.providerPaymentId = paymentEntity?.id;
          order.payment.status = "captured";
          order.statusHistory.push(
            createOrderStatusEvent({
              fromStatus: "pending_payment",
              toStatus: "confirmed",
              actor: "razorpay_webhook",
              source: "webhook",
              reason: `Webhook ${eventType} confirmed payment.`,
            })
          );
          order.updatedAt = new Date().toISOString();
          await saveOrder(order);
          for (const item of order.items) {
            await reserveAndCommitStock(item.productId, item.variantId, item.quantity, "commit");
          }
        } else if (eventType === "payment.failed" && order.status === "pending_payment") {
          order.status = "payment_failed";
          order.payment.status = "failed";
          order.statusHistory.push(
            createOrderStatusEvent({
              fromStatus: "pending_payment",
              toStatus: "payment_failed",
              actor: "razorpay_webhook",
              source: "webhook",
              reason: `Webhook ${eventType} recorded failure.`,
            })
          );
          order.updatedAt = new Date().toISOString();
          await saveOrder(order);
          for (const item of order.items) {
            await reserveAndCommitStock(item.productId, item.variantId, item.quantity, "release");
          }
        }
      }
    }

    await markWebhookEventProcessed(eventId, payload as Record<string, unknown>);
    return NextResponse.json({ status: "processed" });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
