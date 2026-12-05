import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import {
  canTransitionOrderStatus,
  createOrderStatusEvent,
} from "@/lib/commerce/order-state-machine";
import { getOrderById, recordAuditLog, saveOrder } from "@/lib/firestore/repository";
import { dispatchBrevoEmail } from "@/lib/notifications/dispatch";
import { buildOrderStatusEmail } from "@/lib/notifications/templates";
import type { OrderStatus } from "@/types/commerce";

const schema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "processing",
    "packed",
    "shipped",
    "out_for_delivery",
    "delivery_failed",
    "delivered",
    "cancelled",
  ]),
  courierPartner: z.string().max(80).optional(),
  trackingNumber: z.string().max(80).optional(),
  reason: z.string().max(240).optional(),
  notifyCustomer: z.boolean().default(true),
});

export async function POST(req: Request) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status payload" }, { status: 400 });
  }

  const {
    orderId,
    status,
    courierPartner,
    trackingNumber,
    reason,
    notifyCustomer,
  } = parsed.data;

  const order = await getOrderById(orderId);
  if (order && !canTransitionOrderStatus(order.status, status as OrderStatus)) {
    return NextResponse.json(
      { error: `Invalid transition from ${order.status} to ${status}` },
      { status: 400 }
    );
  }

  if (order) {
    const prev = order.status;
    order.status = status;
    if (courierPartner || trackingNumber) {
      order.shipment = {
        ...order.shipment,
        ...(courierPartner ? { provider: courierPartner } : {}),
        ...(trackingNumber ? { trackingNumber } : {}),
        status,
      };
    }
    order.statusHistory.push(
      createOrderStatusEvent({
        fromStatus: prev,
        toStatus: status,
        actor: actor.email,
        source: "admin",
        reason: reason || `Admin updated to ${status}`,
      })
    );
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);

    await recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: "order.status_transition",
      resourceType: "order",
      resourceId: order.id,
      details: `${prev} -> ${status}`,
    });
  }

  let emailSent = false;
  if (
    notifyCustomer &&
    order &&
    (status === "processing" ||
      status === "shipped" ||
      status === "out_for_delivery" ||
      status === "delivery_failed" ||
      status === "delivered")
  ) {
    const emailDoc = buildOrderStatusEmail({
      orderNumber: order.orderNumber,
      customerName: order.shippingAddressSnapshot.name,
      status,
      courierPartner,
      trackingNumber,
      note: reason,
    });
    emailSent = await dispatchBrevoEmail({
      to: [
        {
          email: order.shippingAddressSnapshot.email,
          name: order.shippingAddressSnapshot.name,
        },
      ],
      subject: emailDoc.subject,
      htmlContent: emailDoc.htmlContent,
      textContent: emailDoc.textContent,
      tag: `order-status-${status}`,
      entityRefId: order.orderNumber,
    });
  }

  return NextResponse.json({ updated: true, order, emailSent });
}
