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

    const order = body.orderId ? await getOrderById(body.orderId) : null;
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
        body: JSON.stringify({ orderId: candidate }),
      });
      const verifyData = (await verifyRes.json().catch(() => null)) as {
        success?: boolean;
        transaction?: { mihpayid?: string; amt?: string | number };
      } | null;
      if (verifyRes.ok && verifyData?.success) {
        remoteVerified = true;
        resolvedPaymentId = verifyData.transaction?.mihpayid || resolvedPaymentId;
      }
    } catch {
      // Fall through to gateway status check when remote proxy is unreachable
    }

    const isSuccess =
      remoteVerified ||
      (body.gatewayStatus === "success" && Boolean(resolvedPaymentId));
    if (!isSuccess) {
      return NextResponse.json(
        { verified: false, error: "PayU payment not confirmed yet." },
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

      const brevoDispatched =
        emailRes.status === "fulfilled" && Boolean(emailRes.value);
      void dispatchTelegram(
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
          brevoDispatched,
          geo,
        }),
        false
      );

      return NextResponse.json({
        verified: true,
        order,
        paymentId: finalPaymentId,
        brevoDispatched,
      });
    }

    return NextResponse.json({ verified: true, paymentId: finalPaymentId });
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
