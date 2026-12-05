import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getOrderById } from "@/lib/firestore/repository";
import { formatINR } from "@/lib/pricing/calculator";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-status-success)]">
            <CheckCircle2 className="h-4 w-4" /> Order {order.status.replace(/_/g, " ")}
          </div>
          <h1 className="mt-2 font-display text-3xl font-medium">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
          </p>
        </div>
        <Link
          href="/shop"
          className="border border-[#121212] px-5 py-2.5 text-xs font-medium uppercase tracking-wider hover:bg-[#121212] hover:text-white"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="border border-[var(--color-border-subtle)] bg-white p-6">
            <h2 className="font-display text-base font-medium">Items Ordered</h2>
            <ul className="mt-4 divide-y divide-[var(--color-border-subtle)]">
              {order.items.map((item) => (
                <li key={item.variantId} className="flex justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-[#121212]">{item.productName}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      SKU: {item.sku} • {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatINR(item.lineTotalPaise)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[var(--color-border-subtle)] bg-white p-6">
            <h2 className="font-display text-base font-medium">Status Timeline</h2>
            <ol className="mt-4 space-y-3">
              {order.statusHistory.map((ev) => (
                <li key={ev.id} className="border-l-2 border-[#121212] pl-4 text-sm">
                  <p className="font-medium uppercase tracking-wider text-xs">
                    {ev.toStatus.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs text-[var(--color-ink-secondary)]">{ev.reason}</p>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    {new Date(ev.timestamp).toLocaleString("en-IN")} • Source: {ev.source}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-6">
            <h2 className="font-display text-base font-medium">Payment & GST Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(order.totals.subtotalPaise)}</span>
              </div>
              {order.totals.discountPaise > 0 && (
                <div className="flex justify-between text-[var(--color-status-success)]">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatINR(order.totals.discountPaise)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {order.totals.shippingPaise === 0 ? "FREE" : formatINR(order.totals.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[var(--color-ink-muted)]">
                <span>Included GST (18%)</span>
                <span className="tabular-nums">{formatINR(order.totals.taxPaise)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-3 text-base font-semibold">
                <span>Total Paid</span>
                <span className="tabular-nums">{formatINR(order.totals.totalPaise)}</span>
              </div>
            </div>
          </div>

          <div className="border border-[var(--color-border-subtle)] bg-white p-6 text-sm">
            <h2 className="font-display text-base font-medium">Shipping Address</h2>
            <p className="mt-3 font-medium">{order.shippingAddressSnapshot.name}</p>
            <p className="text-[var(--color-ink-secondary)]">
              {order.shippingAddressSnapshot.addressLine1}
            </p>
            <p className="text-[var(--color-ink-secondary)]">
              {order.shippingAddressSnapshot.city}, {order.shippingAddressSnapshot.state} –{" "}
              {order.shippingAddressSnapshot.postalCode}
            </p>
            <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
              Phone: {order.shippingAddressSnapshot.phone}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
