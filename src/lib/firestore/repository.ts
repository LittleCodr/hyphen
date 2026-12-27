import {
  SEED_ARTICLES,
  SEED_CATEGORIES,
  SEED_COLLECTIONS,
  SEED_CONCERNS,
  SEED_COUPONS,
  SEED_INGREDIENTS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_ROUTINES,
} from "@/data/seed-catalogue";
import { getAdminFirestore } from "@/lib/firebase/admin";
import type {
  AuditLogEntry,
  Category,
  Collection,
  Coupon,
  EditorialArticle,
  Ingredient,
  Order,
  Product,
  Review,
  Routine,
  SkinConcern,
} from "@/types/commerce";

// In-memory store for local development & tests when Firebase Admin credentials are not configured.
// Uses globalThis so state persists across hot-reloads and route handlers in the same Node process.
interface LocalStore {
  products: Product[];
  categories: Category[];
  collections: Collection[];
  ingredients: Ingredient[];
  concerns: SkinConcern[];
  routines: Routine[];
  articles: EditorialArticle[];
  coupons: Coupon[];
  reviews: Review[];
  orders: Order[];
  webhookEvents: Set<string>;
  auditLogs: AuditLogEntry[];
  subscribers: Array<{ email: string; createdAt: string }>;
}

const globalForStore = globalThis as unknown as {
  __hyphenStore?: LocalStore;
  __hyphenStoreVersion?: string;
};

const STORE_VERSION = "verified-v7-free-delivery";

function getLocalStore(): LocalStore {
  if (!globalForStore.__hyphenStore || globalForStore.__hyphenStoreVersion !== STORE_VERSION) {
    globalForStore.__hyphenStoreVersion = STORE_VERSION;
    globalForStore.__hyphenStore = {
      products: structuredClone(SEED_PRODUCTS),
      categories: structuredClone(SEED_CATEGORIES),
      collections: structuredClone(SEED_COLLECTIONS),
      ingredients: structuredClone(SEED_INGREDIENTS),
      concerns: structuredClone(SEED_CONCERNS),
      routines: structuredClone(SEED_ROUTINES),
      articles: structuredClone(SEED_ARTICLES),
      coupons: structuredClone(SEED_COUPONS),
      reviews: structuredClone(SEED_REVIEWS),
      orders: globalForStore.__hyphenStore?.orders ?? [],
      webhookEvents: globalForStore.__hyphenStore?.webhookEvents ?? new Set<string>(),
      auditLogs: globalForStore.__hyphenStore?.auditLogs ?? [],
      subscribers: globalForStore.__hyphenStore?.subscribers ?? [],
    };
  }
  return globalForStore.__hyphenStore;
}

export function getDataSourceMode(): "firestore" | "local-store" {
  return getAdminFirestore() ? "firestore" : "local-store";
}

export async function listActiveProducts(): Promise<Product[]> {
  const db = getAdminFirestore();
  if (db) {
    const snap = await db.collection("products").where("status", "==", "active").get();
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
    }
  }
  return getLocalStore().products.filter((p) => p.status === "active");
}

export async function listAllProducts(): Promise<Product[]> {
  const db = getAdminFirestore();
  if (db) {
    const snap = await db.collection("products").get();
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
    }
  }
  return getLocalStore().products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await listActiveProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const products = await listAllProducts();
  return products.find((p) => p.id === id) ?? null;
}

export async function upsertProduct(product: Product): Promise<Product> {
  const db = getAdminFirestore();
  if (db) {
    await db.collection("products").doc(product.id).set(product, { merge: true });
  }
  const store = getLocalStore();
  const idx = store.products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    store.products[idx] = product;
  } else {
    store.products.unshift(product);
  }
  return product;
}

export async function listCategories(): Promise<Category[]> {
  return getLocalStore().categories;
}

export async function listCollections(): Promise<Collection[]> {
  return getLocalStore().collections.filter((c) => c.status === "active");
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return getLocalStore().collections.find((c) => c.slug === slug) ?? null;
}

export async function listIngredients(): Promise<Ingredient[]> {
  return getLocalStore().ingredients;
}

export async function getIngredientBySlug(slug: string): Promise<Ingredient | null> {
  return getLocalStore().ingredients.find((i) => i.slug === slug) ?? null;
}

export async function listConcerns(): Promise<SkinConcern[]> {
  return getLocalStore().concerns;
}

export async function getConcernBySlug(slug: string): Promise<SkinConcern | null> {
  return getLocalStore().concerns.find((c) => c.slug === slug) ?? null;
}

export async function listRoutines(): Promise<Routine[]> {
  return getLocalStore().routines;
}

export async function getRoutineBySlug(slug: string): Promise<Routine | null> {
  return getLocalStore().routines.find((r) => r.slug === slug) ?? null;
}

export async function listPublishedArticles(): Promise<EditorialArticle[]> {
  return getLocalStore().articles.filter((a) => a.status === "published");
}

export async function getArticleBySlug(slug: string): Promise<EditorialArticle | null> {
  return getLocalStore().articles.find((a) => a.slug === slug && a.status === "published") ?? null;
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const normalized = code.trim().toUpperCase();
  return getLocalStore().coupons.find((c) => c.code === normalized) ?? null;
}

export async function listCoupons(): Promise<Coupon[]> {
  return getLocalStore().coupons;
}

export async function listApprovedReviewsForProduct(productId: string): Promise<Review[]> {
  return getLocalStore().reviews.filter(
    (r) => r.productId === productId && r.status === "approved"
  );
}

export async function listAllReviews(): Promise<Review[]> {
  return getLocalStore().reviews;
}

export async function createReview(review: Review): Promise<Review> {
  const db = getAdminFirestore();
  if (db) {
    await db.collection("reviews").doc(review.id).set(review);
  }
  getLocalStore().reviews.unshift(review);
  return review;
}

export async function updateReviewStatus(
  reviewId: string,
  status: Review["status"]
): Promise<Review | null> {
  const store = getLocalStore();
  const rev = store.reviews.find((r) => r.id === reviewId);
  if (!rev) return null;
  rev.status = status;
  const db = getAdminFirestore();
  if (db) {
    await db.collection("reviews").doc(reviewId).update({ status });
  }
  return rev;
}

export async function saveOrder(order: Order): Promise<Order> {
  const db = getAdminFirestore();
  if (db) {
    await db.collection("orders").doc(order.id).set(order);
  }
  const store = getLocalStore();
  const idx = store.orders.findIndex((o) => o.id === order.id);
  if (idx >= 0) {
    store.orders[idx] = order;
  } else {
    store.orders.unshift(order);
  }
  return order;
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const db = getAdminFirestore();
  if (db) {
    const doc = await db.collection("orders").doc(orderId).get();
    if (doc.exists) return { id: doc.id, ...doc.data() } as Order;
  }
  return getLocalStore().orders.find((o) => o.id === orderId) ?? null;
}

export async function getOrderByProviderOrderId(providerOrderId: string): Promise<Order | null> {
  return (
    getLocalStore().orders.find((o) => o.payment.providerOrderId === providerOrderId) ??
    null
  );
}

export async function listOrders(customerUid?: string): Promise<Order[]> {
  const store = getLocalStore();
  if (customerUid) {
    return store.orders.filter((o) => o.customerUid === customerUid);
  }
  return store.orders;
}

export async function hasProcessedWebhookEvent(eventId: string): Promise<boolean> {
  const db = getAdminFirestore();
  if (db) {
    const doc = await db.collection("webhookEvents").doc(eventId).get();
    if (doc.exists) return true;
  }
  return getLocalStore().webhookEvents.has(eventId);
}

export async function markWebhookEventProcessed(eventId: string, payload: Record<string, unknown>): Promise<void> {
  const db = getAdminFirestore();
  if (db) {
    await db.collection("webhookEvents").doc(eventId).set({
      eventId,
      processedAt: new Date().toISOString(),
      payload,
    });
  }
  getLocalStore().webhookEvents.add(eventId);
}

export async function recordAuditLog(entry: Omit<AuditLogEntry, "id" | "timestamp">): Promise<void> {
  const log: AuditLogEntry = {
    ...entry,
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const db = getAdminFirestore();
  if (db) {
    await db.collection("auditLogs").doc(log.id).set(log);
  }
  getLocalStore().auditLogs.unshift(log);
}

export async function listAuditLogs(): Promise<AuditLogEntry[]> {
  return getLocalStore().auditLogs;
}

export async function reserveAndCommitStock(
  productId: string,
  variantId: string,
  quantity: number,
  mode: "reserve" | "commit" | "release"
): Promise<boolean> {
  const store = getLocalStore();
  const product = store.products.find((p) => p.id === productId);
  const variant = product?.variants.find((v) => v.id === variantId);
  if (!variant) return false;

  if (mode === "reserve") {
    const available = variant.stockOnHand - variant.stockReserved;
    if (available < quantity) return false;
    variant.stockReserved += quantity;
  } else if (mode === "commit") {
    variant.stockReserved = Math.max(0, variant.stockReserved - quantity);
    variant.stockOnHand = Math.max(0, variant.stockOnHand - quantity);
    variant.isAvailable = variant.stockOnHand - variant.stockReserved > 0;
  } else if (mode === "release") {
    variant.stockReserved = Math.max(0, variant.stockReserved - quantity);
    variant.isAvailable = variant.stockOnHand - variant.stockReserved > 0;
  }
  return true;
}

export async function addSubscriber(email: string): Promise<void> {
  const store = getLocalStore();
  if (!store.subscribers.some((s) => s.email === email)) {
    store.subscribers.push({ email, createdAt: new Date().toISOString() });
  }
}
