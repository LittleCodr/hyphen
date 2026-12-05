import { describe, expect, it } from "vitest";
import {
  canTransitionOrderStatus,
  createOrderStatusEvent,
} from "@/lib/commerce/order-state-machine";

describe("Order State Machine", () => {
  it("allows valid forward transitions", () => {
    expect(canTransitionOrderStatus("pending_payment", "confirmed")).toBe(false);
    expect(canTransitionOrderStatus("pending_payment", "paid")).toBe(true);
    expect(canTransitionOrderStatus("paid", "confirmed")).toBe(true);
    expect(canTransitionOrderStatus("confirmed", "processing")).toBe(true);
    expect(canTransitionOrderStatus("processing", "packed")).toBe(true);
    expect(canTransitionOrderStatus("packed", "shipped")).toBe(true);
    expect(canTransitionOrderStatus("shipped", "delivered")).toBe(true);
  });

  it("blocks invalid backward transitions", () => {
    expect(canTransitionOrderStatus("delivered", "pending_payment")).toBe(false);
    expect(canTransitionOrderStatus("cancelled", "shipped")).toBe(false);
    expect(canTransitionOrderStatus("refunded", "confirmed")).toBe(false);
  });

  it("creates immutable status history events", () => {
    const ev = createOrderStatusEvent({
      fromStatus: "paid",
      toStatus: "confirmed",
      actor: "admin@shophyphen.in",
      source: "admin",
      reason: "Verified",
    });
    expect(ev.fromStatus).toBe("paid");
    expect(ev.toStatus).toBe("confirmed");
    expect(ev.id).toMatch(/^evt_/);
  });
});
