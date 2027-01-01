"use client";

import { signInAnonymously } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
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
import type {
  CartItem,
  Coupon,
  FreeGiftItem,
  Order,
  OrderStatus,
  ShippingAddress,
} from "@/types/commerce";

const STORE_BRAND = "hyphen";
const STORE_DOMAIN = "shophyphen.in";

export function sanitizeForFirestore<T>(input: T): T {
  if (input === undefined) return null as unknown as T;
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (
    input !== null &&
    typeof input === "object" &&
    Object.getPrototypeOf(input) === Object.prototype
  ) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out as T;
  }
  return input;
}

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
    const uid = await initializeAnonymousAuth();
    await setDoc(
      doc(db, "abandoned_carts", primaryKey),
      sanitizeForFirestore({
        storeBrand: STORE_BRAND,
        storeDomain: STORE_DOMAIN,
        ...(uid ? { userId: uid } : {}),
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
      }),
      { merge: true }
    );
  } catch {
    // Non-blocking telemetry sync
  }
}

export async function updateAbandonedCartStatus(
  phone?: string,
  email?: string,
  status: "paid" | "recovered" | "failed" | "pending" = "paid",
  extra?: Record<string, unknown>
): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) return;
  const keys = normalizeCartKeys(phone, email);
  if (keys.length === 0) return;
  await initializeAnonymousAuth();

  await Promise.allSettled(
    keys.map((key) =>
      setDoc(
        doc(db, "abandoned_carts", key),
        sanitizeForFirestore({
          storeBrand: STORE_BRAND,
          status,
          recovered: status === "paid" || status === "recovered",
          updatedAt: serverTimestamp(),
          ...(status === "paid" ? { paidAt: serverTimestamp() } : {}),
          ...(extra || {}),
        }),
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
  freeGifts?: FreeGiftItem[];
  subtotalPaise: number;
  discountPaise: number;
  prepaidDiscountPaise?: number;
  shippingPaise: number;
  taxPaise?: number;
  totalPaise: number;
  couponCode?: string;
}): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db) return;
  try {
    const uid = (await initializeAnonymousAuth()) || `guest_${Date.now()}`;
    const fullAddress = params.shippingAddress.landmark?.trim()
      ? `${params.shippingAddress.addressLine1}, Near ${params.shippingAddress.landmark.trim()}`
      : params.shippingAddress.addressLine1;

    const shippingMap = sanitizeForFirestore({
      name: params.shippingAddress.name,
      address: fullAddress,
      ...(params.shippingAddress.addressLine2
        ? { addressLine2: params.shippingAddress.addressLine2 }
        : {}),
      ...(params.shippingAddress.landmark
        ? { landmark: params.shippingAddress.landmark }
        : {}),
      city: params.shippingAddress.city,
      state: params.shippingAddress.state,
      pincode: params.shippingAddress.postalCode,
      country: params.shippingAddress.country,
    });

    const mappedItems = [
      ...params.items.map((i) => ({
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
        isGift: false,
      })),
      ...(params.freeGifts || []).map((g) => ({
        productId: g.productId,
        variantId: g.variantId,
        name: g.name,
        title: g.name,
        size: g.size,
        price: 0,
        image: g.imageUrl || "",
        quantity: 1,
        isGift: true,
      })),
    ];

    await setDoc(
      doc(db, "orders", params.orderId),
      sanitizeForFirestore({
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
        shippingAddress: shippingMap,
        billingAddress: shippingMap,
        gstDetails: params.shippingAddress.gstDetails || null,
        items: mappedItems,
        freeGifts: params.freeGifts || [],
        couponCode: params.couponCode || null,
        subtotal: params.subtotalPaise,
        discount: params.discountPaise,
        prepaidDiscount: params.prepaidDiscountPaise || 0,
        tax: params.taxPaise || 0,
        shipping: params.shippingPaise,
        codFee: 0,
        totalAmount: params.totalPaise,
        amountToPay: params.totalPaise,
        amountRemaining: 0,
        paymentMethod: "prepaid",
        paymentStatus: "pending",
        status: "pending",
        source: "web_checkout",
        thankYouPageReached: false,
        notificationsSent: false,
        statusHistory: [
          {
            status: "pending",
            timestamp: new Date().toISOString(),
            notified: false,
          },
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch {
    // Non-blocking Firestore sync
  }
}

export async function getFirestoreOrderById(orderId: string): Promise<Order | null> {
  const db = getFirebaseClientDb();
  if (!db || !orderId) return null;
  try {
    await initializeAnonymousAuth();
    const snap = await getDoc(doc(db, "orders", orderId));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    const contact = (d.contactInfo || {}) as Record<string, unknown>;
    const addr = (d.shippingAddress || {}) as Record<string, unknown>;
    const pay = (d.paymentDetails || {}) as Record<string, unknown>;
    const rawItems = Array.isArray(d.items) ? (d.items as Array<Record<string, unknown>>) : [];

    return {
      id: snap.id,
      orderNumber: String(d.orderNumber || d.orderId || snap.id),
      customerUid: typeof d.userId === "string" ? d.userId : undefined,
      guestEmail: String(contact.email || ""),
      status: String(d.status || "pending") as OrderStatus,
      currency: "INR",
      couponCode: typeof d.couponCode === "string" ? d.couponCode : undefined,
      items: rawItems.map((i, idx) => {
        const qty = Number(i.quantity || 1);
        const unit = Number(i.price || 0);
        return {
          productId: String(i.productId || `p_${idx}`),
          variantId: String(i.variantId || `v_${idx}`),
          sku: String(i.sku || i.variantId || ""),
          productName: String(i.name || i.title || "HYPHEN Product"),
          variantName: String(i.variantTitle || i.size || ""),
          size: String(i.size || ""),
          imageUrl: String(i.image || ""),
          unitPricePaise: unit,
          quantity: qty,
          lineTotalPaise: unit * qty,
        };
      }),
      totals: {
        subtotalPaise: Number(d.subtotal || 0),
        discountPaise: Number(d.discount || 0),
        shippingPaise: Number(d.shipping || 0),
        taxPaise: Number(d.tax || 0),
        totalPaise: Number(d.totalAmount || 0),
      },
      shippingAddressSnapshot: {
        name: String(addr.name || contact.name || ""),
        phone: String(contact.phone || ""),
        email: String(contact.email || ""),
        addressLine1: String(addr.address || ""),
        landmark: typeof addr.landmark === "string" ? addr.landmark : undefined,
        city: String(addr.city || ""),
        state: String(addr.state || ""),
        postalCode: String(addr.pincode || ""),
        country: "IN",
      },
      payment: {
        provider:
          pay.gateway === "cashfree_proxy"
            ? "cashfree_proxy"
            : pay.gateway === "payu_direct"
            ? "payu_direct"
            : "payu_proxy",
        proxyDomain: String(pay.proxyDomain || "shophyphen.in"),
        providerOrderId:
          typeof d.gatewayOrderId === "string" ? d.gatewayOrderId : undefined,
        providerPaymentId:
          typeof pay.payment_id === "string" ? pay.payment_id : undefined,
        status: d.paymentStatus === "paid" ? "captured" : "pending",
      },
      statusHistory: [],
      createdAt: parseAnyTimestamp(d.createdAt),
      updatedAt: parseAnyTimestamp(d.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function validateFirestoreCoupon(code: string): Promise<Coupon | null> {
  const db = getFirebaseClientDb();
  const normalized = code.trim().toUpperCase();
  if (!db || !normalized) return null;
  try {
    const directSnap = await getDoc(doc(db, "coupons", normalized));
    const docData = directSnap.exists()
      ? directSnap.data()
      : (
          await getDocs(
            query(collection(db, "coupons"), where("code", "==", normalized), limit(1))
          )
        ).docs[0]?.data();
    if (!docData) return null;
    const d = docData as Record<string, unknown>;
    return {
      id: String(d.id || normalized),
      code: String(d.code || normalized).toUpperCase(),
      description: String(d.description || `${normalized} discount`),
      type: d.type === "fixed_paise" ? "fixed_paise" : "percentage",
      value: Number(d.value || 0),
      minOrderPaise: Number(d.minOrderPaise ?? d.minimumOrderAmount ?? 0),
      maxDiscountPaise:
        d.maxDiscountPaise !== undefined ? Number(d.maxDiscountPaise) : undefined,
      isActive: Boolean(d.isActive ?? true),
      expiresAt: typeof d.expiresAt === "string" ? d.expiresAt : undefined,
      used: Boolean(d.used),
      assignedEmail:
        typeof d.assignedEmail === "string"
          ? d.assignedEmail
          : typeof d.customerEmail === "string"
          ? d.customerEmail
          : undefined,
    };
  } catch {
    return null;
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
      thankYouPageReached: true,
      paymentDetails: {
        gateway: "payu_direct",
        proxyDomain: "shophyphen.in",
        cf_order_id: paymentDetails.cfOrderId || null,
        payment_id: paymentDetails.paymentId,
        gateway_order_id: paymentDetails.gatewayOrderId,
        paidAt: new Date().toISOString(),
      },
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Ignore if order doc was offline-only or requires admin rule
  }
}

export async function markFirestoreThankYouReached(orderId: string): Promise<void> {
  const db = getFirebaseClientDb();
  if (!db || !orderId) return;
  try {
    await initializeAnonymousAuth();
    await updateDoc(doc(db, "orders", orderId), {
      thankYouPageReached: true,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking telemetry marker
  }
}

export async function saveUserCheckoutProfile(
  address: ShippingAddress
): Promise<void> {
  const db = getFirebaseClientDb();
  const auth = getFirebaseClientAuth();
  const uid = auth?.currentUser?.uid;
  if (!db || !uid || uid.startsWith("guest_")) return;
  try {
    await setDoc(
      doc(db, "users", uid),
      sanitizeForFirestore({
        storeBrand: STORE_BRAND,
        name: address.name,
        email: address.email,
        phone: address.phone,
        defaultAddress: {
          addressLine1: address.addressLine1,
          ...(address.landmark ? { landmark: address.landmark } : {}),
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
        },
        ...(address.gstDetails ? { gstDetails: address.gstDetails } : {}),
        updatedAt: serverTimestamp(),
      }),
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
