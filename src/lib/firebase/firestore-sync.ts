"use client";

import { signInAnonymously } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore/lite";
import {
  getFirebaseClientAuth,
  getFirebaseClientDb,
} from "@/lib/firebase/client";
import type { CartItem, OrderStatus, ShippingAddress } from "@/types/commerce";

const STORE_BRAND = "hyphen";
const STORE_DOMAIN = "shophyphen.in";

export function normalizeCartKeys(phone?: string, email?: string): string[] {
  const keys: string[] = [];
  const digits = (phone || "").replace(/\D/g, "").slice(-10);
  if (digits.length === 10) keys.push(`p_${digits}`);
  const cleanEmail = (email || "").trim().toLowerCase();
  if (cleanEmail && cleanEmail.includes("@")) keys.push(`e_${cleanEmail}`);
  return keys;
}

export async function initializeAnonymousAuth(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const auth = getFirebaseClientAuth();
  if (!auth) return null;
  if (auth.currentUser) return auth.currentUser.uid;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user.uid;
  } catch {
    return null;
  }
}

export async function logAbandonedCart(params: {
  email?: string;
  phone?: string;
  name?: string;
  items: CartItem[];
  subtotalPaise: number;
  orderId?: string;
  status?: "active" | "pending" | "failed" | "abandoned" | "recovered" | "paid";
}): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) return;
  const keys = normalizeCartKeys(params.phone, params.email);
  if (keys.length === 0 || params.items.length === 0) return;

  const primaryKey = keys[0]!;
  try {
    await initializeAnonymousAuth();
    await setDoc(
      doc(db, "abandoned_carts", primaryKey),
      {
        storeBrand: STORE_BRAND,
        storeDomain: STORE_DOMAIN,
        email: (params.email || "").trim().toLowerCase(),
        phone: (params.phone || "").replace(/\D/g, "").slice(-10),
        name: (params.name || "").trim(),
        cartItems: params.items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          slug: i.slug,
          name: i.name,
          size: i.size,
          price: i.unitPricePaise,
          image: i.imageUrl,
          quantity: i.quantity,
        })),
        subtotal: params.subtotalPaise,
        orderId: params.orderId || null,
        status: params.status || "active",
        recovered: params.status === "paid" || params.status === "recovered",
        notified: false,
        lastActive: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-blocking telemetry sync
  }
}

export async function updateAbandonedCartStatus(
  phone?: string,
  email?: string,
  status: "paid" | "recovered" | "failed" = "paid",
  extra?: Record<string, unknown>
): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) return;
  const keys = normalizeCartKeys(phone, email);
  if (keys.length === 0) return;

  await Promise.allSettled(
    keys.map((key) =>
      setDoc(
        doc(db, "abandoned_carts", key),
        {
          storeBrand: STORE_BRAND,
          status,
          recovered: status === "paid" || status === "recovered",
          updatedAt: serverTimestamp(),
          ...(status === "paid" ? { paidAt: serverTimestamp() } : {}),
          ...(extra || {}),
        },
        { merge: true }
      )
    )
  );
}

export async function createFirestoreOrder(params: {
  orderId: string;
  orderNumber: string;
  gatewayOrderId: string;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  couponCode?: string;
}): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) return;
  try {
    const uid = (await initializeAnonymousAuth()) || `guest_${Date.now()}`;
    await setDoc(doc(db, "orders", params.orderId), {
      storeBrand: STORE_BRAND,
      storeDomain: STORE_DOMAIN,
      orderId: params.orderId,
      orderNumber: params.orderNumber,
      gatewayOrderId: params.gatewayOrderId,
      userId: uid,
      contactInfo: {
        name: params.shippingAddress.name,
        phone: params.shippingAddress.phone,
        email: params.shippingAddress.email,
      },
      shippingAddress: {
        name: params.shippingAddress.name,
        address: params.shippingAddress.addressLine1,
        city: params.shippingAddress.city,
        state: params.shippingAddress.state,
        pincode: params.shippingAddress.postalCode,
        country: params.shippingAddress.country,
      },
      items: params.items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        slug: i.slug,
        name: i.name,
        title: i.name,
        variantTitle: i.variantName,
        size: i.size,
        price: i.unitPricePaise,
        image: i.imageUrl,
        quantity: i.quantity,
      })),
      couponCode: params.couponCode || null,
      subtotal: params.subtotalPaise,
      discount: params.discountPaise,
      shipping: params.shippingPaise,
      codFee: 0,
      totalAmount: params.totalPaise,
      amountToPay: params.totalPaise,
      amountRemaining: 0,
      paymentMethod: "prepaid",
      paymentStatus: "pending",
      status: "pending",
      statusHistory: [
        {
          status: "pending",
          timestamp: new Date().toISOString(),
          notified: false,
        },
      ],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking Firestore sync
  }
}

export async function markFirestoreOrderPaid(
  orderId: string,
  paymentDetails: {
    paymentId: string;
    cfOrderId?: string;
    gatewayOrderId: string;
  }
): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db || !orderId) return;
  try {
    await updateDoc(doc(db, "orders", orderId), {
      paymentStatus: "paid",
      status: "processing",
      paymentMethod: "prepaid",
      amountRemaining: 0,
      paymentDetails: {
        gateway: "cashfree_proxy",
        proxyDomain: "himscience.shop",
        cf_order_id: paymentDetails.cfOrderId || null,
        payment_id: paymentDetails.paymentId,
        gateway_order_id: paymentDetails.gatewayOrderId,
        paidAt: new Date().toISOString(),
      },
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Ignore if order doc was offline-only
  }
}

export async function saveUserCheckoutProfile(
  address: ShippingAddress
): Promise<void> {
  const db = getFirebaseClientDb();
  const auth = getFirebaseClientAuth();
  const uid = auth?.currentUser?.uid;
  if (!db || !uid) return;
  try {
    await setDoc(
      doc(db, "users", uid),
      {
        storeBrand: STORE_BRAND,
        name: address.name,
        email: address.email,
        phone: address.phone,
        defaultAddress: {
          addressLine1: address.addressLine1,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-blocking
  }
}

export async function logPromoEmail(
  email: string,
  source = "footer"
): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db || !email.includes("@")) return;
  try {
    await addDoc(collection(db, "promo_emails"), {
      storeBrand: STORE_BRAND,
      storeDomain: STORE_DOMAIN,
      email: email.trim().toLowerCase(),
      source,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Ignore
  }
}

export async function logContactMessageToFirestore(params: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  orderId?: string;
  message: string;
}): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) return;
  try {
    await addDoc(collection(db, "contact_messages"), {
      name: params.name.trim(),
      email: params.email.trim().toLowerCase(),
      phone: (params.phone || "").trim(),
      subject: params.subject.trim(),
      orderId: (params.orderId || "").trim(),
      message: params.message.trim(),
      clientIp: "client-browser",
      city: "Unknown",
      region: "IN",
      country: "India",
      zip: "",
      isp: "Client",
      deviceSummary:
        typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 80) : "Web",
      source: "shophyphen-contact",
      createdAt: serverTimestamp(),
    });
  } catch {
    // Ignore if rules reject
  }
}

export interface FirestoreSyncOrder {
  id: string;
  orderNumber: string;
  gatewayOrderId?: string;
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
}

export interface FirestoreAbandonedCart {
  id: string;
  name: string;
  email: string;
  phone: string;
  subtotalPaise: number;
  itemsCount: number;
  status: string;
  recovered: boolean;
  lastActiveIso: string;
}

export interface FirestorePromoSubscriber {
  id: string;
  email: string;
  source: string;
  createdAtIso: string;
}

export function parseAnyTimestamp(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === "string") return val;
  if (typeof val === "number") {
    return new Date(val > 1e12 ? val : val * 1000).toISOString();
  }
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.toDate === "function") {
      return (obj.toDate as () => Date)().toISOString();
    }
    const sec = Number(obj.seconds ?? obj._seconds);
    if (Number.isFinite(sec) && sec > 0) {
      return new Date(sec * 1000).toISOString();
    }
  }
  return new Date().toISOString();
}

export async function fetchFirestoreAdminSnapshot(): Promise<{
  orders: FirestoreSyncOrder[];
  abandonedCarts: FirestoreAbandonedCart[];
  promoEmails: FirestorePromoSubscriber[];
}> {
  const db = getFirebaseClientDb();
  if (!db) return { orders: [], abandonedCarts: [], promoEmails: [] };

  try {
    const [ordersSnap, cartsSnap, promoSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, "orders"),
          where("storeBrand", "==", STORE_BRAND),
          limit(100)
        )
      ),
      getDocs(
        query(
          collection(db, "abandoned_carts"),
          where("storeBrand", "==", STORE_BRAND),
          limit(100)
        )
      ),
      getDocs(
        query(
          collection(db, "promo_emails"),
          where("storeBrand", "==", STORE_BRAND),
          orderBy("createdAt", "desc"),
          limit(100)
        )
      ).catch(() =>
        getDocs(
          query(
            collection(db, "promo_emails"),
            where("storeBrand", "==", STORE_BRAND),
            limit(100)
          )
        )
      ),
    ]);

    const orders: FirestoreSyncOrder[] = ordersSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const contact = (data.contactInfo || {}) as Record<string, unknown>;
      const addr = (data.shippingAddress || {}) as Record<string, unknown>;
      return {
        id: d.id,
        orderNumber: String(data.orderNumber || data.orderId || d.id),
        gatewayOrderId:
          typeof data.gatewayOrderId === "string"
            ? data.gatewayOrderId
            : undefined,
        customerName: String(contact.name || addr.name || "Customer"),
        email: String(contact.email || ""),
        phone: String(contact.phone || ""),
        city: String(addr.city || ""),
        state: String(addr.state || ""),
        totalPaise: Number(data.totalAmount || 0),
        paymentStatus: String(data.paymentStatus || "pending"),
        status: String(data.status || "pending"),
        courierPartner:
          typeof data.courierPartner === "string"
            ? data.courierPartner
            : undefined,
        trackingNumber:
          typeof data.trackingNumber === "string"
            ? data.trackingNumber
            : undefined,
        createdAtIso: parseAnyTimestamp(data.createdAt),
      };
    });

    const paidIdentifiers = new Set(
      orders
        .filter(
          (o) =>
            o.paymentStatus === "paid" ||
            o.status === "processing" ||
            o.status === "confirmed" ||
            o.status === "shipped" ||
            o.status === "delivered"
        )
        .flatMap((o) => [
          o.email.toLowerCase(),
          o.phone.replace(/\D/g, "").slice(-10),
        ])
        .filter(Boolean)
    );

    const abandonedCarts: FirestoreAbandonedCart[] = cartsSnap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const email = String(data.email || "").toLowerCase();
        const phone = String(data.phone || "").replace(/\D/g, "").slice(-10);
        const alreadyPaid =
          paidIdentifiers.has(email) || paidIdentifiers.has(phone);
        const cartItems = Array.isArray(data.cartItems) ? data.cartItems : [];
        return {
          id: d.id,
          name: String(data.name || ""),
          email,
          phone,
          subtotalPaise: Number(data.subtotal || 0),
          itemsCount: cartItems.length,
          status: alreadyPaid ? "paid" : String(data.status || "active"),
          recovered: Boolean(data.recovered) || alreadyPaid,
          lastActiveIso: parseAnyTimestamp(data.lastActive),
        };
      })
      .filter((c) => !c.recovered);

    const promoEmails: FirestorePromoSubscriber[] = promoSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        email: String(data.email || ""),
        source: String(data.source || "storefront"),
        createdAtIso: parseAnyTimestamp(data.createdAt),
      };
    });

    orders.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    return { orders, abandonedCarts, promoEmails };
  } catch {
    return { orders: [], abandonedCarts: [], promoEmails: [] };
  }
}

export async function updateFirestoreOrderStatusClient(params: {
  orderId: string;
  status: OrderStatus;
  courierPartner?: string;
  trackingNumber?: string;
}): Promise<boolean> {
  const db = getFirebaseClientDb();
  if (!db) return false;
  try {
    await updateDoc(doc(db, "orders", params.orderId), {
      status: params.status,
      ...(params.courierPartner ? { courierPartner: params.courierPartner } : {}),
      ...(params.trackingNumber ? { trackingNumber: params.trackingNumber } : {}),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}
