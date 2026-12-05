import type { OrderStatus, OrderStatusEvent } from "@/types/commerce";

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["payment_processing", "paid", "payment_failed", "cancelled"],
  payment_processing: ["paid", "payment_failed", "cancelled"],
  paid: ["confirmed", "refund_pending", "cancelled"],
  confirmed: ["processing", "cancelled", "refund_pending"],
  processing: ["packed", "cancelled", "refund_pending"],
  packed: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
  delivered: ["refund_pending"],
  cancelled: [],
  refund_pending: ["partially_refunded", "refunded"],
  partially_refunded: ["refunded"],
  refunded: [],
  payment_failed: ["pending_payment", "cancelled"],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function createOrderStatusEvent(params: {
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  actor: string;
  source: OrderStatusEvent["source"];
  reason: string;
}): OrderStatusEvent {
  return {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    fromStatus: params.fromStatus,
    toStatus: params.toStatus,
    actor: params.actor,
    source: params.source,
    reason: params.reason,
    timestamp: new Date().toISOString(),
  };
}
