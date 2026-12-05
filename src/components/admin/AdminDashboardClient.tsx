"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { formatINR } from "@/lib/pricing/calculator";
import type { AuditLogEntry, Order, OrderStatus, Product, Review } from "@/types/commerce";

interface AdminOverviewData {
  kpis: {
    totalProducts: number;
    totalOrders: number;
    gmvPaise: number;
    pendingReviews: number;
    lowStockCount: number;
  };
  products: Product[];
  orders: Order[];
  reviews: Review[];
  auditLogs: AuditLogEntry[];
  lowStockVariants: Array<{
    productId: string;
    productName: string;
    variantId: string;
    sku: string;
    available: number;
  }>;
  merchantDiagnostics: Array<{
    productId: string;
    name: string;
    sku: string;
    status: "ready" | "warning";
    issues: string[];
  }>;
}

export function AdminDashboardClient() {
  const { user, signIn, getIdToken, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<
    "overview" | "products" | "orders" | "reviews" | "merchant" | "audit"
  >("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);

  // Admin quick sign-in form if not signed in as admin
  const [email, setEmail] = useState("admin@shophyphen.in");
  const [password, setPassword] = useState("admin123");

  const getHeaders = useCallback(async (): Promise<HeadersInit> => {
    const token = await getIdToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else if (user?.email) {
      headers["x-admin-email"] = user.email;
    }
    return headers;
  }, [getIdToken, user?.email]);

  const fetchOverview = useCallback(async () => {
    if (!user?.isAdmin) return;
    setLoading(true);
    try {
      const headers = await getHeaders();
      const res = await fetch("/api/admin/overview", { headers });
      if (res.ok) {
        setData((await res.json()) as AdminOverviewData);
      }
    } finally {
      setLoading(false);
    }
  }, [getHeaders, user?.isAdmin]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleStockAdjust = async (
    productId: string,
    variantId: string,
    nextStock: number
  ) => {
    const headers = await getHeaders();
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers,
      body: JSON.stringify({ productId, variantId, stockOnHand: Math.max(0, nextStock) }),
    });
    if (res.ok) {
      toast("Inventory updated.", "success");
      fetchOverview();
    } else {
      toast("Failed to update inventory.", "error");
    }
  };

  const handleOrderTransition = async (orderId: string, status: OrderStatus) => {
    const headers = await getHeaders();
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status, reason: `Admin updated to ${status}` }),
    });
    if (res.ok) {
      toast(`Order transitioned to ${status}.`, "success");
      fetchOverview();
    } else {
      const err = (await res.json()) as { error?: string };
      toast(err.error || "Invalid transition.", "error");
    }
  };

  const handleReviewModerate = async (
    reviewId: string,
    status: "approved" | "rejected"
  ) => {
    const headers = await getHeaders();
    const res = await fetch(`/api/admin/reviews/${reviewId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast(`Review ${status}.`, "success");
      fetchOverview();
    }
  };

  if (authLoading) {
    return <div className="container-editorial py-16 text-sm">Checking authorization...</div>;
  }

  if (!user || !user.isAdmin) {
    return (
      <div className="container-editorial py-16">
        <div className="mx-auto max-w-md border border-[var(--color-border-subtle)] bg-white p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-slate-dark)]">
            Protected Console
          </p>
          <h1 className="mt-2 font-display text-2xl font-medium">Admin Sign In</h1>
          <p className="mt-2 text-xs text-[var(--color-ink-secondary)]">
            Sign in with an authorized administrator account to manage catalogue, inventory, orders, and Merchant Center feeds.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await signIn(email, password);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-[var(--color-border-strong)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-[var(--color-border-strong)] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#121212] py-3 text-xs font-medium uppercase tracking-wider text-white"
            >
              Access Admin Console
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container-editorial py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-slate-dark)]">
            Operations & Commerce
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium">Admin Console</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["overview", "products", "orders", "reviews", "merchant", "audit"] as const).map(
            (t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-wider ${
                  tab === t
                    ? "bg-[#121212] text-white"
                    : "border border-[var(--color-border-subtle)] bg-white text-[#121212]"
                }`}
              >
                {t}
              </button>
            )
          )}
        </div>
      </div>

      {loading || !data ? (
        <p className="py-12 text-sm text-[var(--color-ink-muted)]">Loading console data...</p>
      ) : (
        <div className="mt-8">
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <div className="border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">Active SKUs</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{data.kpis.totalProducts}</p>
                </div>
                <div className="border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">Total Orders</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{data.kpis.totalOrders}</p>
                </div>
                <div className="border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">GMV (INR)</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{formatINR(data.kpis.gmvPaise)}</p>
                </div>
                <div className="border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">Pending Reviews</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{data.kpis.pendingReviews}</p>
                </div>
                <div className="border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">Low Stock Alerts</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{data.kpis.lowStockCount}</p>
                </div>
              </div>

              <div className="border border-[var(--color-border-subtle)] bg-white p-6">
                <h2 className="font-display text-base font-medium">Low-Stock Variants (&le; 20 units)</h2>
                {data.lowStockVariants.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--color-ink-muted)]">All SKUs are well stocked.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-[var(--color-border-subtle)] text-sm">
                    {data.lowStockVariants.map((v) => (
                      <li key={v.variantId} className="flex items-center justify-between py-2.5">
                        <span>{v.productName} ({v.sku})</span>
                        <span className="font-semibold text-[var(--color-status-warning)]">
                          {v.available} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="overflow-x-auto border border-[var(--color-border-subtle)] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Variant / SKU</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">On Hand</th>
                    <th className="p-4">Quick Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-subtle)]">
                  {data.products.flatMap((p) =>
                    p.variants.map((v) => (
                      <tr key={v.id}>
                        <td className="p-4 font-medium">{p.name}</td>
                        <td className="p-4 text-xs text-[var(--color-ink-secondary)]">
                          {v.name} ({v.sku})
                        </td>
                        <td className="p-4 tabular-nums">{formatINR(v.pricePaise)}</td>
                        <td className="p-4 tabular-nums">{v.stockOnHand}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleStockAdjust(p.id, v.id, v.stockOnHand + 10)}
                              className="border border-[#121212] px-2.5 py-1 text-xs hover:bg-[#121212] hover:text-white"
                            >
                              +10
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStockAdjust(p.id, v.id, v.stockOnHand - 5)}
                              className="border border-[var(--color-border-strong)] px-2.5 py-1 text-xs"
                            >
                              -5
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-4">
              {data.orders.length === 0 ? (
                <p className="text-sm text-[var(--color-ink-muted)]">No orders recorded yet.</p>
              ) : (
                data.orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-4 border border-[var(--color-border-subtle)] bg-white p-5"
                  >
                    <div>
                      <p className="font-display text-base font-medium">{ord.orderNumber}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        {ord.guestEmail} • {formatINR(ord.totals.totalPaise)} • Current:{" "}
                        <strong className="uppercase">{ord.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(["processing", "packed", "shipped", "delivered"] as OrderStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleOrderTransition(ord.id, st)}
                            className="border border-[#121212] px-3 py-1.5 text-xs uppercase tracking-wider hover:bg-[#121212] hover:text-white"
                          >
                            Mark {st}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-4">
              {data.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[var(--color-border-subtle)] bg-white p-5"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {rev.authorName} — {rev.rating}/5 ({rev.status})
                    </p>
                    <p className="text-sm font-medium">{rev.title}</p>
                    <p className="text-xs text-[var(--color-ink-secondary)]">{rev.body}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleReviewModerate(rev.id, "approved")}
                      className="bg-[#121212] px-3 py-1.5 text-xs uppercase text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewModerate(rev.id, "rejected")}
                      className="border border-red-600 px-3 py-1.5 text-xs uppercase text-red-600"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "merchant" && (
            <div className="border border-[var(--color-border-subtle)] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-medium">
                  Google Merchant Center Diagnostics
                </h2>
                <a
                  href="/api/feeds/google-shopping"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold uppercase tracking-wider underline"
                >
                  Open XML Feed
                </a>
              </div>
              <ul className="mt-4 divide-y divide-[var(--color-border-subtle)] text-sm">
                {data.merchantDiagnostics.map((d) => (
                  <li key={d.productId} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{d.name}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">SKU: {d.sku}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold uppercase ${
                        d.status === "ready"
                          ? "bg-[var(--color-bg-sage)] text-[var(--color-status-success)]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {d.status === "ready" ? "Feed Ready" : d.issues.join(", ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === "audit" && (
            <div className="border border-[var(--color-border-subtle)] bg-white p-6">
              <h2 className="font-display text-base font-medium">Admin Audit Logs</h2>
              {data.auditLogs.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--color-ink-muted)]">No mutations logged yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--color-border-subtle)] text-xs">
                  {data.auditLogs.map((log) => (
                    <li key={log.id} className="py-3">
                      <span className="font-semibold">{log.action}</span> by {log.actorEmail} —{" "}
                      {log.details} ({new Date(log.timestamp).toLocaleString("en-IN")})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
