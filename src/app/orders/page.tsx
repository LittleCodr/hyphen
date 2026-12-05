"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listLocalOrders } from "@/lib/payments/cashfree-proxy";
import { formatINR } from "@/lib/pricing/calculator";
import type { Order } from "@/types/commerce";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: Order[] }) => {
        const serverOrders = d.orders ?? [];
        const localOrders = listLocalOrders();
        const seen = new Set(serverOrders.map((o) => o.orderNumber));
        const merged = [
          ...serverOrders,
          ...localOrders.filter((o) => !seen.has(o.orderNumber)),
        ];
        setOrders(merged);
      })
      .catch(() => setOrders(listLocalOrders()))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-editorial py-12 lg:py-16">
      <h1 className="font-display text-[var(--text-h1)] font-medium text-[#121212]">
        Orders &amp; Tracking
      </h1>
      <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
        Recent verified orders and their real-time fulfilment status.
      </p>

      {loading ? (
        <p className="mt-8 text-sm text-[var(--color-ink-muted)]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <p className="font-display text-lg font-semibold">No orders placed yet</p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-full bg-[var(--color-accent-lime)] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#121212]"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((ord) => (
            <Link
              key={ord.id}
              href={`/checkout/success?orderId=${encodeURIComponent(ord.id)}&gatewayOrderId=${encodeURIComponent(ord.payment.providerOrderId || ord.orderNumber)}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] hover:border-[#121212]"
            >
              <div>
                <p className="font-display text-base font-medium">{ord.orderNumber}</p>
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                  {new Date(ord.createdAt).toLocaleString("en-IN")} • {ord.items.length} item(s)
                  {ord.payment.providerPaymentId
                    ? ` • Ref ${ord.payment.providerPaymentId}`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <span className="rounded-full bg-[var(--color-bg-sage)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-status-success)]">
                  {ord.status.replace(/_/g, " ")}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(ord.totals.totalPaise)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
