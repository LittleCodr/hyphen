import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import {
  listAllProducts,
  listAllReviews,
  listAuditLogs,
  listCoupons,
  listOrders,
} from "@/lib/firestore/repository";

export async function GET(req: Request) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [products, orders, reviews, coupons, auditLogs] = await Promise.all([
    listAllProducts(),
    listOrders(),
    listAllReviews(),
    listCoupons(),
    listAuditLogs(),
  ]);

  const gmvPaise = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "payment_failed")
    .reduce((sum, o) => sum + o.totals.totalPaise, 0);

  const lowStockVariants = products.flatMap((p) =>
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

  const merchantDiagnostics = products.map((p) => {
    const v = p.variants[0];
    const issues: string[] = [];
    if (!v?.gtin) issues.push("Missing GTIN");
    if (!p.image?.url) issues.push("Missing primary image");
    if (!v || v.pricePaise <= 0) issues.push("Invalid price");
    return {
      productId: p.id,
      name: p.name,
      sku: v?.sku ?? "N/A",
      status: issues.length === 0 ? "ready" : "warning",
      issues,
    };
  });

  return NextResponse.json({
    kpis: {
      totalProducts: products.length,
      totalOrders: orders.length,
      gmvPaise,
      pendingReviews: reviews.filter((r) => r.status === "pending").length,
      lowStockCount: lowStockVariants.length,
    },
    products,
    orders,
    reviews,
    coupons,
    auditLogs,
    lowStockVariants,
    merchantDiagnostics,
  });
}
