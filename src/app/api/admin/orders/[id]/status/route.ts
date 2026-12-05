import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import {
  canTransitionOrderStatus,
  createOrderStatusEvent,
} from "@/lib/commerce/order-state-machine";
import { getOrderById, recordAuditLog, saveOrder } from "@/lib/firestore/repository";
import type { OrderStatus } from "@/types/commerce";

const schema = z.object({
  status: z.string().min(1),
  reason: z.string().min(2).max(200).default("Updated by admin"),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
  }

  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const nextStatus = parsed.data.status as OrderStatus;
  if (!canTransitionOrderStatus(order.status, nextStatus)) {
    return NextResponse.json(
      { error: `Invalid transition from ${order.status} to ${nextStatus}` },
      { status: 400 }
    );
  }

  const prev = order.status;
  order.status = nextStatus;
  order.statusHistory.push(
    createOrderStatusEvent({
      fromStatus: prev,
      toStatus: nextStatus,
      actor: actor.email,
      source: "admin",
      reason: parsed.data.reason,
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
    details: `${prev} -> ${nextStatus}`,
  });

  return NextResponse.json({ order });
}
