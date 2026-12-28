import { NextResponse } from "next/server";
import {
  getOrderById,
  reserveAndCommitStock,
  saveOrder,
} from "@/lib/firestore/repository";
import { createOrderStatusEvent } from "@/lib/commerce/order-state-machine";
import { PAYU_PROXY_HOST, PAYU_VERIFY_ENDPOINT } from "@/lib/payments/payu-proxy";
import { dispatchBrevoEmail, dispatchTelegram } from "@/lib/notifications/dispatch";
import { resolveClientGeo } from "@/lib/notifications/geo";
import {
  buildOrderConfirmationEmail,
  formatPaymentSuccessTelegram,
} from "@/lib/notifications/templates";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      orderId?: string;
      gatewayOrderId?: string;
      txnid?: string;
      paymentId?: string;
      gatewayStatus?: string;
    };

    const candidate = body.txnid || body.gatewayOrderId || body.orderId || "";
    if (!candidate) {
      return NextResponse.json(
        { verified: false, error: "Missing PayU transaction reference." },
        { status: 400 }
      );
    }

    const order = await getOrderById(body.orderId || candidate);
    if (order && (order.status === "confirmed" || order.status === "paid")) {
      return NextResponse.json({
        verified: true,
        order,
        paymentId: order.payment.providerPaymentId || body.paymentId,
      });
    }

    let remoteVerified = false;
    let resolvedPaymentId = body.paymentId;

    try {
      const verifyRes = await fetch(PAYU_VERIFY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txnid: candidate, orderId: body.orderId || candidate }),
      });
      const verifyData = (await verifyRes.json().catch(() => null)) as {
        success?: boolean;
        verified?: boolean;
        paymentId?: string;
        transaction?: { mihpayid?: string };
      } | null;
      if (verifyRes.ok && (verifyData?.success || verifyData?.verified)) {
        remoteVerified = true;
        resolvedPaymentId =
          verifyData.paymentId || verifyData.transaction?.mihpayid || resolvedPaymentId;
      }
    } catch {
      // Fallback below
    }

    const confirmed =
      remoteVerified ||
      ((body.gatewayStatus === "success" || body.gatewayStatus === "paid") &&
        Boolean(resolvedPaymentId));

    if (!confirmed) {
      return NextResponse.json(
        {
          verified: false,
          source: "payu_proxy",
          error: "Payment not confirmed yet with PayU proxy gateway.",
        },
        { status: 400 }
      );
    }

    const finalPaymentId = resolvedPaymentId || `PAYU_${candidate}`;

    if (order) {
      const prevStatus = order.status;
      order.status = "confirmed";
      order.payment.provider = "payu_proxy";
      order.payment.proxyDomain = PAYU_PROXY_HOST;
      order.payment.providerPaymentId = finalPaymentId;
      order.payment.status = "captured";
      order.statusHistory.push(
        createOrderStatusEvent({
          fromStatus: prevStatus,
          toStatus: "confirmed",
          actor: "payment_gateway",
          source: "payment_verify",
          reason: `Verified PayU transaction via ${PAYU_PROXY_HOST} proxy (${finalPaymentId}).`,
        })
      );
      order.updatedAt = new Date().toISOString();
      await saveOrder(order);

      for (const item of order.items) {
        await reserveAndCommitStock(item.productId, item.variantId, item.quantity, "commit");
      }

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
        paymentId: finalPaymentId,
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

      await dispatchTelegram(
        formatPaymentSuccessTelegram({
          orderNumber: order.orderNumber,
          paymentId: finalPaymentId,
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
          brevoDispatched: emailRes.status === "fulfilled" && Boolean(emailRes.value),
          geo,
        }),
        false
      );
    }

    return NextResponse.json({
      verified: true,
      source: "payu_proxy",
      order,
      paymentId: finalPaymentId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        verified: false,
        error: err instanceof Error ? err.message : "PayU verification failed.",
      },
      { status: 500 }
    );
  }
}
