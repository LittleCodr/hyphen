import { NextResponse } from "next/server";
import {
  getOrderById,
  reserveAndCommitStock,
  saveOrder,
} from "@/lib/firestore/repository";
import {
  canTransitionOrderStatus,
  createOrderStatusEvent,
} from "@/lib/commerce/order-state-machine";
import {
  CASHFREE_PROXY_HOST,
  verifyCashfreeWithHub,
} from "@/lib/payments/cashfree-proxy";
import { verifyCashfreeOrderDirect } from "@/lib/payments/cashfree-server";
import {
  dispatchBrevoEmail,
  dispatchTelegram,
} from "@/lib/notifications/dispatch";
import { resolveClientGeo } from "@/lib/notifications/geo";
import {
  buildOrderConfirmationEmail,
  formatPaymentSuccessTelegram,
} from "@/lib/notifications/templates";
import { cashfreeVerifySchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = cashfreeVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { verified: false, error: "Invalid Cashfree verification payload." },
        { status: 400 }
      );
    }

    const { orderId, gatewayOrderId, paymentId } = parsed.data;
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json(
        { verified: false, error: "Order not found." },
        { status: 404 }
      );
    }

    // Idempotency guard
    if (order.status === "confirmed" || order.status === "paid") {
      return NextResponse.json({
        verified: true,
        order,
        paymentId: order.payment.providerPaymentId || paymentId,
      });
    }

    const directAppId = process.env.CASHFREE_APP_ID;
    const directSecretKey = process.env.CASHFREE_SECRET_KEY;

    const hubResult =
      directAppId && directSecretKey
        ? await verifyCashfreeOrderDirect({
            appId: directAppId,
            secretKey: directSecretKey,
            envMode: process.env.CASHFREE_ENV,
            candidates: [
              gatewayOrderId || "",
              order.payment.providerOrderId || "",
              order.orderNumber,
            ],
          })
        : await verifyCashfreeWithHub(
            gatewayOrderId || order.payment.providerOrderId || order.orderNumber,
            order.orderNumber
          );

    if (!hubResult.paid) {
      if (
        hubResult.orderStatus === "FAILED" &&
        canTransitionOrderStatus(order.status, "payment_failed")
      ) {
        const prev = order.status;
        order.status = "payment_failed";
        order.payment.status = "failed";
        order.statusHistory.push(
          createOrderStatusEvent({
            fromStatus: prev,
            toStatus: "payment_failed",
            actor: "payment_gateway",
            source: "payment_verify",
            reason: `Cashfree hub reported status: ${hubResult.orderStatus}.`,
          })
        );
        order.updatedAt = new Date().toISOString();
        await saveOrder(order);
        for (const item of order.items) {
          await reserveAndCommitStock(
            item.productId,
            item.variantId,
            item.quantity,
            "release"
          );
        }
      }
      return NextResponse.json(
        {
          verified: false,
          orderStatus: hubResult.orderStatus,
          error:
            hubResult.rawError ||
            `Payment not confirmed yet (status: ${hubResult.orderStatus}).`,
        },
        { status: 400 }
      );
    }

    const usedDirectGateway = Boolean(directAppId && directSecretKey);
    const resolvedPaymentId =
      hubResult.paymentId || paymentId || `CF_${order.orderNumber}`;
    const prevStatus = order.status;
    order.status = "confirmed";
    order.payment.provider = usedDirectGateway ? "cashfree" : "cashfree_proxy";
    order.payment.proxyDomain = usedDirectGateway
      ? "api.cashfree.com"
      : CASHFREE_PROXY_HOST;
    order.payment.providerPaymentId = resolvedPaymentId;
    order.payment.status = "captured";
    order.statusHistory.push(
      createOrderStatusEvent({
        fromStatus: prevStatus,
        toStatus: "confirmed",
        actor: "payment_gateway",
        source: "payment_verify",
        reason: `Verified via ${
          usedDirectGateway
            ? "Cashfree Direct PG"
            : `Cashfree proxy (${CASHFREE_PROXY_HOST})`
        } payment ${resolvedPaymentId}.`,
      })
    );
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);

    for (const item of order.items) {
      await reserveAndCommitStock(
        item.productId,
        item.variantId,
        item.quantity,
        "commit"
      );
    }

    // Fire Brevo order confirmation email + Telegram Paid alert non-blockingly
    const geo = await resolveClientGeo(req);
    const addr = order.shippingAddressSnapshot;
    const addressText = `${addr.addressLine1}, ${addr.city}, ${addr.state} ${addr.postalCode}`;
    const emailDoc = buildOrderConfirmationEmail({
      orderNumber: order.orderNumber,
      customerName: addr.name,
      totalPaise: order.totals.totalPaise,
      items: order.items.map((i) => ({
        name: i.productName,
        size: i.size,
        quantity: i.quantity,
        lineTotalPaise: i.lineTotalPaise,
      })),
      shippingAddress: addressText,
      paymentId: resolvedPaymentId,
      couponCode: order.couponCode,
    });

    const [emailRes] = await Promise.allSettled([
      dispatchBrevoEmail({
        to: [{ email: addr.email, name: addr.name }],
        subject: emailDoc.subject,
        htmlContent: emailDoc.htmlContent,
        textContent: emailDoc.textContent,
        tag: "order-confirmation",
        entityRefId: order.orderNumber,
      }),
    ]);

    const brevoDispatched =
      emailRes.status === "fulfilled" && Boolean(emailRes.value);

    void dispatchTelegram(
      formatPaymentSuccessTelegram({
        orderNumber: order.orderNumber,
        paymentId: resolvedPaymentId,
        customerName: addr.name,
        phone: addr.phone,
        email: addr.email,
        address: addressText,
        items: order.items.map((i) => ({
          name: i.productName,
          size: i.size,
          qty: i.quantity,
          lineTotalRupees: i.lineTotalPaise / 100,
        })),
        totalRupees: order.totals.totalPaise / 100,
        brevoDispatched,
        geo,
      }),
      false
    );

    return NextResponse.json({
      verified: true,
      order,
      paymentId: resolvedPaymentId,
      cfOrderId: hubResult.cfOrderId,
      brevoDispatched,
    });
  } catch (err) {
    return NextResponse.json(
      {
        verified: false,
        error:
          err instanceof Error
            ? err.message
            : "Cashfree verification server error.",
      },
      { status: 500 }
    );
  }
}
