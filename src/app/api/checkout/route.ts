import { NextResponse } from "next/server";
import {
  getCouponByCode,
  getProductById,
  reserveAndCommitStock,
  saveOrder,
} from "@/lib/firestore/repository";
import { createOrderStatusEvent } from "@/lib/commerce/order-state-machine";
import { CASHFREE_PROXY_HOST } from "@/lib/payments/cashfree-proxy";
import { calculateCartTotals } from "@/lib/pricing/calculator";
import { checkoutRequestSchema } from "@/lib/validation/schemas";
import type { Order, OrderItemSnapshot } from "@/types/commerce";

export async function POST(req: Request) {
  const reserved: Array<{ productId: string; variantId: string; quantity: number }> = [];

  try {
    const body = await req.json();
    const parsed = checkoutRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout payload." },
        { status: 400 }
      );
    }

    const { items, couponCode, shippingAddress } = parsed.data;
    const snapshots: OrderItemSnapshot[] = [];

    for (const input of items) {
      const product = await getProductById(input.productId);
      if (!product || product.status !== "active") {
        throw new Error(`Product ${input.productId} is unavailable.`);
      }
      const variant = product.variants.find((v) => v.id === input.variantId);
      if (!variant || !variant.isAvailable) {
        throw new Error(`Selected variant for ${product.name} is unavailable.`);
      }

      const ok = await reserveAndCommitStock(
        product.id,
        variant.id,
        input.quantity,
        "reserve"
      );
      if (!ok) {
        throw new Error(`Insufficient stock for ${product.name} (${variant.size}).`);
      }
      reserved.push({
        productId: product.id,
        variantId: variant.id,
        quantity: input.quantity,
      });

      snapshots.push({
        productId: product.id,
        variantId: variant.id,
        sku: variant.sku,
        productName: product.name,
        variantName: variant.name,
        size: variant.size,
        imageUrl: variant.imageUrl || product.image.url,
        unitPricePaise: variant.pricePaise,
        quantity: input.quantity,
        lineTotalPaise: variant.pricePaise * input.quantity,
      });
    }

    const coupon = couponCode ? await getCouponByCode(couponCode) : null;
    const totals = calculateCartTotals(
      snapshots.map((s) => ({
        unitPricePaise: s.unitPricePaise,
        quantity: s.quantity,
      })),
      coupon
    );

    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const orderNumber = `HYP-${Math.floor(100000 + Math.random() * 900000)}`;
    const gatewayOrderId = `HYP_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const now = new Date().toISOString();
    const order: Order = {
      id: orderId,
      orderNumber,
      guestEmail: shippingAddress.email,
      status: "pending_payment",
      currency: "INR",
      couponCode: coupon && totals.discountPaise > 0 ? coupon.code : undefined,
      items: snapshots,
      totals: {
        subtotalPaise: totals.subtotalPaise,
        discountPaise: totals.discountPaise,
        shippingPaise: totals.shippingPaise,
        taxPaise: totals.taxPaise,
        totalPaise: totals.totalPaise,
      },
      shippingAddressSnapshot: shippingAddress,
      payment: {
        provider: "cashfree_proxy",
        proxyDomain: CASHFREE_PROXY_HOST,
        providerOrderId: gatewayOrderId,
        status: "pending",
      },
      statusHistory: [
        createOrderStatusEvent({
          fromStatus: null,
          toStatus: "pending_payment",
          actor: shippingAddress.email,
          source: "checkout",
          reason: `Order created; inventory reserved for ${CASHFREE_PROXY_HOST} Cashfree proxy checkout.`,
        }),
      ],
      createdAt: now,
      updatedAt: now,
    };

    await saveOrder(order);

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      totals: order.totals,
      payment: {
        provider: "cashfree_proxy",
        proxyDomain: CASHFREE_PROXY_HOST,
        providerOrderId: gatewayOrderId,
        amountPaise: totals.totalPaise,
        currency: "INR",
      },
    });
  } catch (err) {
    // Release any reserved stock on failure
    for (const r of reserved) {
      await reserveAndCommitStock(r.productId, r.variantId, r.quantity, "release");
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed." },
      { status: 400 }
    );
  }
}
