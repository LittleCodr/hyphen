import type { OrderStatus, OrderStatusEvent } from "@/types/commerce";

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["payment_processing", "paid", "payment_failed", "cancelled"],
  payment_processing: ["paid", "payment_failed", "cancelled"],
  paid: ["confirmed", "processing", "refund_pending", "cancelled"],
  confirmed: ["processing", "packed", "shipped", "cancelled", "refund_pending"],
  processing: ["packed", "shipped", "out_for_delivery", "cancelled", "refund_pending"],
  packed: ["shipped", "out_for_delivery", "cancelled"],
  shipped: ["out_for_delivery", "delivered", "delivery_failed"],
  out_for_delivery: ["delivered", "delivery_failed"],
  delivered: ["refund_pending"],
  delivery_failed: ["out_for_delivery", "refund_pending", "cancelled"],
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
