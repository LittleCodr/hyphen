import { NextResponse } from "next/server";
import {
  getOrderById,
  reserveAndCommitStock,
  saveOrder,
} from "@/lib/firestore/repository";
import { createOrderStatusEvent } from "@/lib/commerce/order-state-machine";
import {
  RAZORPAY_PROXY_HOST,
  RAZORPAY_VERIFY_ENDPOINT,
} from "@/lib/payments/razorpay-proxy";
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
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const rzpOrderId = String(body.razorpay_order_id || "").trim();
    const rzpPaymentId = String(body.razorpay_payment_id || "").trim();
    const rzpSignature = String(body.razorpay_signature || "").trim();

    if (!rzpOrderId || !rzpPaymentId || !rzpSignature) {
      return NextResponse.json(
        { verified: false, error: "Missing Razorpay signature verification fields." },
        { status: 400 }
      );
    }

    const order = body.orderId ? await getOrderById(body.orderId) : null;
    if (order && (order.status === "confirmed" || order.status === "paid")) {
      return NextResponse.json({
        verified: true,
        order,
        paymentId: order.payment.providerPaymentId || rzpPaymentId,
      });
    }

    const verifyRes = await fetch(RAZORPAY_VERIFY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: body.orderId || body.gatewayOrderId || rzpOrderId,
        razorpay_order_id: rzpOrderId,
        razorpay_payment_id: rzpPaymentId,
        razorpay_signature: rzpSignature,
      }),
    });

    const verifyData = (await verifyRes.json().catch(() => null)) as {
      success?: boolean;
      error?: string;
      payment?: { id?: string; method?: string };
    } | null;

    if (!verifyRes.ok || !verifyData?.success) {
      return NextResponse.json(
        {
          verified: false,
          error:
            verifyData?.error || "Razorpay signature verification failed.",
        },
        { status: 400 }
      );
    }

    const finalPaymentId = verifyData.payment?.id || rzpPaymentId;
    if (order) {
      const prevStatus = order.status;
      order.status = "confirmed";
      order.payment.provider = "razorpay_proxy";
      order.payment.proxyDomain = RAZORPAY_PROXY_HOST;
      order.payment.providerOrderId = rzpOrderId;
      order.payment.providerPaymentId = finalPaymentId;
      order.payment.status = "captured";
      order.statusHistory.push(
        createOrderStatusEvent({
          fromStatus: prevStatus,
          toStatus: "confirmed",
          actor: "payment_gateway",
          source: "payment_verify",
          reason: `Verified Razorpay payment via ${RAZORPAY_PROXY_HOST} proxy (${finalPaymentId}).`,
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
        paymentMethod: verifyData.payment?.method,
        brevoDispatched,
      });
    }

    return NextResponse.json({
      verified: true,
      paymentId: finalPaymentId,
      paymentMethod: verifyData.payment?.method,
    });
  } catch (err) {
    return NextResponse.json(
      {
        verified: false,
        error:
          err instanceof Error ? err.message : "Razorpay verification error.",
      },
      { status: 500 }
    );
  }
}
