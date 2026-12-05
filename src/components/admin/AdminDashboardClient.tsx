"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { SEED_PRODUCTS } from "@/data/seed-catalogue";
import {
  type FirestoreAbandonedCart,
  type FirestorePromoSubscriber,
  type FirestoreSyncOrder,
  fetchFirestoreAdminSnapshot,
  updateFirestoreOrderStatusClient,
} from "@/lib/firebase/firestore-sync";
import { listLocalOrders } from "@/lib/payments/cashfree-proxy";
import { formatINR } from "@/lib/pricing/calculator";
import type {
  AuditLogEntry,
  Order,
  OrderStatus,
  Product,
  Review,
} from "@/types/commerce";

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

type UnifiedOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  totalPaise: number;
  paymentStatus: string;
  status: string;
  courierPartner?: string;
  trackingNumber?: string;
  createdAtIso: string;
};

export function AdminDashboardClient() {
  const { user, signIn, signInWithGoogle, getIdToken, loading: authLoading } =
    useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<
    | "overview"
    | "products"
    | "orders"
    | "abandoned"
    | "promo"
    | "reviews"
    | "merchant"
    | "audit"
  >("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [fsOrders, setFsOrders] = useState<FirestoreSyncOrder[]>([]);
  const [abandonedCarts, setAbandonedCarts] = useState<
    FirestoreAbandonedCart[]
  >([]);
  const [promoEmails, setPromoEmails] = useState<FirestorePromoSubscriber[]>(
    []
  );
  const [loading, setLoading] = useState(false);

  // Admin quick sign-in form if not signed in as admin
  const [email, setEmail] = useState("admin@shophyphen.in");
  const [password, setPassword] = useState("admin123");
  const [googleBusy, setGoogleBusy] = useState(false);

  // Order search & fulfillment controls
  const [orderSearch, setOrderSearch] = useState("");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [courierDrafts, setCourierDrafts] = useState<Record<string, string>>({});
  const [awbDrafts, setAwbDrafts] = useState<Record<string, string>>({});

  // Promo outreach composer
  const [promoSubject, setPromoSubject] = useState(
    "A personal note on your everyday HYPHEN routine"
  );
  const [promoBody, setPromoBody] = useState(
    "Hi there,\n\nThanks for exploring HYPHEN Skincare. Here is an exclusive code for 10% off your next prepaid order across our barrier-repair and vitamin serums."
  );
  const [promoCoupon, setPromoCoupon] = useState("GLOW10");
  const [sendingPromo, setSendingPromo] = useState(false);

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
      const [apiRes, fsSnapshot] = await Promise.all([
        fetch("/api/admin/overview", { headers }).catch(() => null),
        fetchFirestoreAdminSnapshot(),
      ]);

      setFsOrders(fsSnapshot.orders);
      setAbandonedCarts(fsSnapshot.abandonedCarts);
      setPromoEmails(fsSnapshot.promoEmails);

      if (apiRes && apiRes.ok) {
        setData((await apiRes.json()) as AdminOverviewData);
      } else {
        // Fallback overview constructed directly from verified local seed + browser/Firestore data for static Pages
        const localOrders = listLocalOrders();
        const lowStockVariants = SEED_PRODUCTS.flatMap((p) =>
          p.variants
            .filter((v) => v.stockOnHand - v.stockReserved <= 20)
            .map((v) => ({
              productId: p.id,
              productName: p.name,
              variantId: v.id,
              sku: v.sku,
              available: v.stockOnHand - v.stockReserved,
            }))
        );
        const merchantDiagnostics = SEED_PRODUCTS.map((p) => {
          const v = p.variants[0];
          const issues: string[] = [];
          if (!v?.gtin) issues.push("Missing GTIN");
          if (!p.image?.url) issues.push("Missing primary image");
          if (!v || v.pricePaise <= 0) issues.push("Invalid price");
          return {
            productId: p.id,
            name: p.name,
            sku: v?.sku ?? "N/A",
            status: (issues.length === 0 ? "ready" : "warning") as
              | "ready"
              | "warning",
            issues,
          };
        });
        setData({
          kpis: {
            totalProducts: SEED_PRODUCTS.length,
            totalOrders: Math.max(fsSnapshot.orders.length, localOrders.length),
            gmvPaise: fsSnapshot.orders.reduce((s, o) => s + o.totalPaise, 0),
            pendingReviews: 0,
            lowStockCount: lowStockVariants.length,
          },
          products: SEED_PRODUCTS,
          orders: localOrders,
          reviews: [],
          auditLogs: [],
          lowStockVariants,
          merchantDiagnostics,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [getHeaders, user?.isAdmin]);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const mergedOrders = useMemo<UnifiedOrder[]>(() => {
    const map = new Map<string, UnifiedOrder>();
    for (const f of fsOrders) {
      map.set(f.orderNumber, f);
    }
    for (const o of data?.orders ?? []) {
      if (!map.has(o.orderNumber)) {
        map.set(o.orderNumber, {
          id: o.id,
          orderNumber: o.orderNumber,
          customerName: o.shippingAddressSnapshot.name,
          email: o.guestEmail,
          phone: o.shippingAddressSnapshot.phone,
          city: o.shippingAddressSnapshot.city,
          state: o.shippingAddressSnapshot.state,
          totalPaise: o.totals.totalPaise,
          paymentStatus: o.payment.status,
          status: o.status,
          courierPartner: o.shipment?.provider,
          trackingNumber: o.shipment?.trackingNumber,
          createdAtIso: o.createdAt,
        });
      }
    }
    const q = orderSearch.trim().toLowerCase();
    return Array.from(map.values())
      .filter((o) => {
        if (!q) return true;
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q) ||
          (o.trackingNumber || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  }, [data?.orders, fsOrders, orderSearch]);

  const handleStockAdjust = async (
    productId: string,
    variantId: string,
    nextStock: number
  ) => {
    const headers = await getHeaders();
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        productId,
        variantId,
        stockOnHand: Math.max(0, nextStock),
      }),
    }).catch(() => null);
    if (res?.ok) {
      toast("Inventory updated.", "success");
      void fetchOverview();
    } else {
      toast("Inventory API requires active server runtime.", "info");
    }
  };

  const handleOrderTransition = async (ord: UnifiedOrder, status: OrderStatus) => {
    const orderId = ord.id;
    const courierPartner = courierDrafts[orderId]?.trim() || undefined;
    const trackingNumber = awbDrafts[orderId]?.trim() || undefined;
    const headers = await getHeaders();

    await updateFirestoreOrderStatusClient({
      orderId,
      status,
      courierPartner,
      trackingNumber,
    });

    const res = await fetch("/api/admin/update-order-status", {
      method: "POST",
      headers,
      body: JSON.stringify({
        orderId,
        orderNumber: ord.orderNumber,
        customerName: ord.customerName,
        customerEmail: ord.email,
        status,
        courierPartner,
        trackingNumber,
        notifyCustomer,
        reason: `Admin updated to ${status}`,
      }),
    }).catch(() => null);

    if (res?.ok) {
      const payload = (await res.json()) as { emailSent?: boolean };
      toast(
        payload.emailSent
          ? `Order updated to ${status} & Brevo email sent.`
          : `Order updated to ${status}.`,
        "success"
      );
    } else {
      toast(`Firestore status updated to ${status}.`, "success");
    }
    void fetchOverview();
  };

  const handlePrintSlip = (ord: UnifiedOrder) => {
    const w = window.open("", "_blank", "width=460,height=640");
    if (!w) return;
    w.document.write(`
      <html>
        <head><title>Packing Slip #${ord.orderNumber}</title></head>
        <body style="font-family:monospace;padding:24px;max-width:400px;">
          <h2>HYPHEN SKINCARE — PREPAID SLIP</h2>
          <hr/>
          <p><strong>Order:</strong> #${ord.orderNumber}</p>
          <p><strong>Customer:</strong> ${ord.customerName}</p>
          <p><strong>Phone:</strong> ${ord.phone}</p>
          <p><strong>City/State:</strong> ${ord.city}, ${ord.state}</p>
          <p><strong>Paid Amount:</strong> ${formatINR(ord.totalPaise)}</p>
          <p style="padding:8px;border:2px solid #000;font-weight:bold;text-align:center;">
            100% PREPAID — COLLECT ₹0 CASH ON DELIVERY
          </p>
          ${ord.courierPartner ? `<p><strong>Courier:</strong> ${ord.courierPartner}</p>` : ""}
          ${ord.trackingNumber ? `<p><strong>AWB:</strong> ${ord.trackingNumber}</p>` : ""}
          <script>window.print();</script>
        </body>
      </html>
    `);
    w.document.close();
  };

  const handleSendCartRecovery = async (cart: FirestoreAbandonedCart) => {
    const headers = await getHeaders();
    const res = await fetch("/api/admin/recover-cart", {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: cart.email || undefined,
        phone: cart.phone || undefined,
        name: cart.name || undefined,
        subtotalPaise: cart.subtotalPaise,
        itemsCount: cart.itemsCount || 1,
        couponCode: "GLOW10",
      }),
    }).catch(() => null);
    if (res?.ok) {
      toast("Recovery email & Telegram alert dispatched.", "success");
    } else {
      toast(
        "Use the WhatsApp 1-tap button on static hosting or enable Node server API for Brevo dispatch.",
        "info"
      );
    }
  };

  const handleSendPromoBatch = async () => {
    if (promoEmails.length === 0) {
      toast("No subscriber emails found yet.", "info");
      return;
    }
    setSendingPromo(true);
    try {
      const headers = await getHeaders();
      const res = await fetch("/api/admin/send-promo", {
        method: "POST",
        headers,
        body: JSON.stringify({
          subject: promoSubject,
          bodyText: promoBody,
          couponCode: promoCoupon || undefined,
          recipients: promoEmails.map((p) => ({ email: p.email })),
        }),
      });
      if (res.ok) {
        const result = (await res.json()) as { sent: number; failed: number };
        toast(`Dispatched to ${result.sent} subscribers.`, "success");
      } else {
        const err = (await res.json()) as { error?: string };
        toast(err.error || "Promo dispatch requires active server runtime.", "error");
      }
    } catch {
      toast("Promo API requires active server runtime.", "error");
    } finally {
      setSendingPromo(false);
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
    }).catch(() => null);
    if (res?.ok) {
      toast(`Review ${status}.`, "success");
      void fetchOverview();
    }
  };

  if (authLoading) {
    return (
      <div className="container-editorial py-16 text-sm">
        Checking authorization...
      </div>
    );
  }

  if (!user || !user.isAdmin) {
    return (
      <div className="container-editorial py-16">
        <div className="mx-auto max-w-md rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
            Protected Control Plane
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold">
            HYPHEN Admin Console
          </h1>
          <p className="mt-2 text-xs text-[var(--color-ink-secondary)]">
            Authorized for{" "}
            <span className="font-mono">hurkinds@gmail.com</span> and{" "}
            <span className="font-mono">littlecodr@gmail.com</span> via Google
            Sign-In, or use local operator credentials.
          </p>

          <button
            type="button"
            disabled={googleBusy}
            onClick={async () => {
              setGoogleBusy(true);
              try {
                await signInWithGoogle();
              } catch (err) {
                toast(
                  err instanceof Error
                    ? err.message
                    : "Google Sign-In failed.",
                  "error"
                );
              } finally {
                setGoogleBusy(false);
              }
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent-lime)] py-3 text-xs font-bold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
          >
            {googleBusy ? "Signing in..." : "Sign in with Google (Firebase)"}
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[var(--color-ink-muted)]">
            <span className="h-px flex-1 bg-[var(--color-border-subtle)]" />
            OR LOCAL DEV SIGN IN
            <span className="h-px flex-1 bg-[var(--color-border-subtle)]" />
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await signIn(email, password);
            }}
            className="space-y-4"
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
                className="mt-1 w-full rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-sm"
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
                className="mt-1 w-full rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#121212] py-3 text-xs font-medium uppercase tracking-wider text-white"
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
            Firestore Sync + Prepaid Operations ({user.email})
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold">
            HYPHEN Admin Console
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              "overview",
              "orders",
              "abandoned",
              "promo",
              "products",
              "reviews",
              "merchant",
              "audit",
            ] as const
          ).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider ${
                tab === t
                  ? "bg-[#121212] text-white"
                  : "border border-[var(--color-border-subtle)] bg-white text-[#121212]"
              }`}
            >
              {t === "abandoned"
                ? `Abandoned (${abandonedCarts.length})`
                : t === "orders"
                ? `Orders (${mergedOrders.length})`
                : t === "promo"
                ? `Promo (${promoEmails.length})`
                : t}
            </button>
          ))}
        </div>
      </div>

      {loading || !data ? (
        <p className="py-12 text-sm text-[var(--color-ink-muted)]">
          Syncing Cloud Firestore &amp; operations data...
        </p>
      ) : (
        <div className="mt-8">
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Active SKUs
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold">
                    {data.kpis.totalProducts}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Prepaid Orders
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold">
                    {mergedOrders.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Prepaid Collected GMV
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold">
                    {formatINR(
                      mergedOrders.reduce((s, o) => s + o.totalPaise, 0)
                    )}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Drop-off Carts
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold">
                    {abandonedCarts.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Promo Leads
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold">
                    {promoEmails.length}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6">
                <h2 className="font-display text-base font-medium">
                  Low-Stock Variants (&le; 20 units)
                </h2>
                {data.lowStockVariants.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
                    All SKUs are well stocked.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[var(--color-border-subtle)] text-sm">
                    {data.lowStockVariants.map((v) => (
                      <li
                        key={v.variantId}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span>
                          {v.productName} ({v.sku})
                        </span>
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

          {tab === "orders" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-4">
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ID, name, phone, email, city, or AWB..."
                  className="min-w-[260px] flex-1 rounded-xl border border-[var(--color-border-strong)] px-3.5 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121212]">
                  <input
                    type="checkbox"
                    checked={notifyCustomer}
                    onChange={(e) => setNotifyCustomer(e.target.checked)}
                  />
                  Send Brevo Status Email on transition
                </label>
              </div>

              {mergedOrders.length === 0 ? (
                <p className="rounded-2xl bg-white p-8 text-center text-sm text-[var(--color-ink-muted)]">
                  No orders recorded yet.
                </p>
              ) : (
                mergedOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="space-y-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <p className="font-display text-base font-semibold">
                            #{ord.orderNumber}
                          </p>
                          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#166534]">
                            100% Prepaid
                          </span>
                          <span className="rounded-full bg-[var(--color-bg-well)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#121212]">
                            {ord.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                          {ord.customerName} • {ord.phone} • {ord.email} •{" "}
                          {ord.city}, {ord.state}
                        </p>
                        <p className="mt-1 text-xs font-semibold tabular-nums">
                          Paid Online: {formatINR(ord.totalPaise)} • Collect ₹0
                          on delivery
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePrintSlip(ord)}
                        className="rounded-full border border-[#121212] px-4 py-1.5 text-xs font-semibold hover:bg-[#121212] hover:text-white"
                      >
                        Print Prepaid Slip
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder={`Courier (e.g. Delhivery) ${
                          ord.courierPartner ? `[${ord.courierPartner}]` : ""
                        }`}
                        value={courierDrafts[ord.id] ?? ord.courierPartner ?? ""}
                        onChange={(e) =>
                          setCourierDrafts((prev) => ({
                            ...prev,
                            [ord.id]: e.target.value,
                          }))
                        }
                        className="rounded-xl border border-[var(--color-border-strong)] px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder={`AWB Tracking # ${
                          ord.trackingNumber ? `[${ord.trackingNumber}]` : ""
                        }`}
                        value={awbDrafts[ord.id] ?? ord.trackingNumber ?? ""}
                        onChange={(e) =>
                          setAwbDrafts((prev) => ({
                            ...prev,
                            [ord.id]: e.target.value,
                          }))
                        }
                        className="rounded-xl border border-[var(--color-border-strong)] px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          "processing",
                          "shipped",
                          "out_for_delivery",
                          "delivered",
                          "delivery_failed",
                        ] as OrderStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleOrderTransition(ord, st)}
                          className="rounded-full border border-[#121212]/25 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider hover:bg-[#121212] hover:text-white"
                        >
                          Mark {st.replace(/_/g, " ")}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "abandoned" && (
            <div className="space-y-4">
              {abandonedCarts.length === 0 ? (
                <p className="rounded-2xl bg-white p-8 text-center text-sm text-[var(--color-ink-muted)]">
                  Zero unrecovered abandoned carts right now.
                </p>
              ) : (
                abandonedCarts.map((cart) => {
                  const cleanDigits = cart.phone.replace(/\D/g, "").slice(-10);
                  const waHref = cleanDigits
                    ? `https://wa.me/91${cleanDigits}?text=${encodeURIComponent(
                        `Hi ${cart.name || "there"}, your HYPHEN skincare bag worth ${formatINR(
                          cart.subtotalPaise
                        )} is waiting! Use code GLOW10 at https://shophyphen.in/checkout`
                      )}`
                    : null;
                  return (
                    <div
                      key={cart.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5"
                    >
                      <div>
                        <p className="font-display text-sm font-semibold text-[#121212]">
                          {cart.name || "Visitor"} •{" "}
                          {cart.phone || cart.email || cart.id}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                          {cart.itemsCount} item(s) • Bag Value:{" "}
                          <strong>{formatINR(cart.subtotalPaise)}</strong> • Last
                          active:{" "}
                          {new Date(cart.lastActiveIso).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-[var(--color-accent-lime)] px-4 py-2 text-xs font-bold text-[#121212]"
                          >
                            WhatsApp 1-Tap
                          </a>
                        )}
                        {cart.email && (
                          <button
                            type="button"
                            onClick={() => handleSendCartRecovery(cart)}
                            className="rounded-full bg-[#121212] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-accent-cobalt)]"
                          >
                            Send Brevo Recovery
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === "promo" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold">
                  Conversational Brevo Outreach ({promoEmails.length} Leads)
                </h2>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={promoSubject}
                    onChange={(e) => setPromoSubject(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Message (1-to-1 Plain Letter Format)
                  </label>
                  <textarea
                    rows={5}
                    value={promoBody}
                    onChange={(e) => setPromoBody(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Coupon Code
                  </label>
                  <input
                    type="text"
                    value={promoCoupon}
                    onChange={(e) => setPromoCoupon(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  disabled={sendingPromo}
                  onClick={handleSendPromoBatch}
                  className="rounded-full bg-[#121212] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[var(--color-accent-cobalt)] disabled:opacity-50"
                >
                  {sendingPromo
                    ? "Dispatching Batch..."
                    : `Send via Brevo (${promoEmails.length})`}
                </button>
              </div>

              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6 lg:col-span-5">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                  Captured Subscribers
                </h3>
                {promoEmails.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
                    No newsletter leads synced yet.
                  </p>
                ) : (
                  <ul className="mt-3 max-h-80 divide-y divide-[var(--color-border-subtle)] overflow-y-auto text-xs">
                    {promoEmails.map((sub) => (
                      <li key={sub.id} className="flex justify-between py-2.5">
                        <span className="font-medium">{sub.email}</span>
                        <span className="text-[var(--color-ink-muted)]">
                          {sub.source}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="overflow-x-auto rounded-2xl border border-[var(--color-border-subtle)] bg-white">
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
                        <td className="p-4 tabular-nums">
                          {formatINR(v.pricePaise)}
                        </td>
                        <td className="p-4 tabular-nums">{v.stockOnHand}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleStockAdjust(p.id, v.id, v.stockOnHand + 10)
                              }
                              className="border border-[#121212] px-2.5 py-1 text-xs hover:bg-[#121212] hover:text-white"
                            >
                              +10
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleStockAdjust(p.id, v.id, v.stockOnHand - 5)
                              }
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

          {tab === "reviews" && (
            <div className="space-y-4">
              {data.reviews.length === 0 ? (
                <p className="rounded-2xl bg-white p-8 text-center text-sm text-[var(--color-ink-muted)]">
                  No customer reviews submitted yet.
                </p>
              ) : (
                data.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {rev.authorName} — {rev.rating}/5 ({rev.status})
                      </p>
                      <p className="text-sm font-medium">{rev.title}</p>
                      <p className="text-xs text-[var(--color-ink-secondary)]">
                        {rev.body}
                      </p>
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
                ))
              )}
            </div>
          )}

          {tab === "merchant" && (
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6">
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
                  <li
                    key={d.productId}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="font-medium">{d.name}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        SKU: {d.sku}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold uppercase ${
                        d.status === "ready"
                          ? "bg-[var(--color-bg-sage)] text-[var(--color-status-success)]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {d.status === "ready"
                        ? "Feed Ready"
                        : d.issues.join(", ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === "audit" && (
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-6">
              <h2 className="font-display text-base font-medium">
                Admin Audit Logs
              </h2>
              {data.auditLogs.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
                  No mutations logged yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--color-border-subtle)] text-xs">
                  {data.auditLogs.map((log) => (
                    <li key={log.id} className="py-3">
                      <span className="font-semibold">{log.action}</span> by{" "}
                      {log.actorEmail} — {log.details} (
                      {new Date(log.timestamp).toLocaleString("en-IN")})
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
