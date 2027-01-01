export type CurrencyCode = "INR";

export interface SEOFields {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  indexable?: boolean;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  primaryKeyword?: string;
  keywordClusterIds?: string[];
  lastReviewedAt?: string;
}

export interface ProductSEO {
  productId: string;
  slug: string;
  seo: SEOFields;
  productSchemaEnabled: boolean;
  merchantFeedEnabled: boolean;
  verifiedDataStatus: "verified" | "needs_review" | "unverified";
  sourceReferences: string[];
}

export type ProductStatus = "draft" | "active" | "archived";

export interface MediaAsset {
  url: string;
  alt: string;
  type: "image" | "video";
  width?: number;
  height?: number;
  sortOrder?: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  gtin?: string;
  mpn?: string;
  name: string;
  size: string;
  pricePaise: number;
  compareAtPricePaise?: number;
  stockOnHand: number;
  stockReserved: number;
  isAvailable: boolean;
  colorHex?: string;
  imageUrl?: string;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  brand: string;
  productType: string;
  categoryIds: string[];
  collectionIds: string[];
  shortDescription: string;
  description: string;
  benefits: string[];
  keyActives: Array<{ name: string; percentage?: string; role: string }>;
  fullIngredients: string;
  usageInstructions: string[];
  warnings: string[];
  faqs: ProductFAQ[];
  ingredientIds: string[];
  skinTypeIds: string[];
  concernIds: string[];
  routineStep: "cleanse" | "tone" | "treat" | "moisturize" | "protect" | "lip-care" | "body" | "combo";
  status: ProductStatus;
  isBestseller?: boolean;
  isNewLaunch?: boolean;
  badge?: string;
  image: MediaAsset;
  gallery: MediaAsset[];
  variants: ProductVariant[];
  ratingAverage: number;
  reviewCount: number;
  sourceUrl?: string;
  verificationStatus?: string;
  seo: {
    title: string;
    description: string;
    canonicalPath: string;
    noindex: boolean;
    primaryKeyword?: string;
    keywordClusterIds?: string[];
    lastReviewedAt?: string;
  };
  verifiedDataStatus?: "verified" | "needs_review" | "unverified";
  sourceReferences?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
}

export interface CollectionComparisonRow {
  name: string;
  productSlug: string;
  keyActives: string;
  bestFor: string;
  sizeAndPrice: string;
  rating: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  heroSubtitle: string;
  imageUrl: string;
  status: "active" | "archived";
  featured?: boolean;
  categoryIds?: string[];
  productSlugs?: string[];
  seoTitle?: string;
  seoDescription?: string;
  directAnswer?: string;
  comparisonRows?: CollectionComparisonRow[];
  faqs?: ProductFAQ[];
}

export interface Ingredient {
  id: string;
  name: string;
  slug: string;
  scientificName: string;
  summary: string;
  howItWorks: string;
  idealFor: string[];
  concentrationRange: string;
  accentColor: string;
  layeringGuidance?: string;
  cautions?: string;
  lastReviewedAt?: string;
  sources?: Array<{ label: string; url: string }>;
  faqs?: ProductFAQ[];
}

export interface SkinConcern {
  id: string;
  name: string;
  slug: string;
  headline: string;
  description: string;
  recommendedSteps: string[];
  audience?: string;
  cautions?: string;
  lastReviewedAt?: string;
  sources?: Array<{ label: string; url: string }>;
  faqs?: ProductFAQ[];
}

export interface Routine {
  id: string;
  name: string;
  slug: string;
  timeOfDay: "AM" | "PM" | "AM & PM";
  skinType: string;
  description: string;
  steps: Array<{
    stepNumber: number;
    label: string;
    productSlug: string;
    note: string;
  }>;
  bundlePricePaise?: number;
  compareAtPricePaise?: number;
}

export interface EditorialComparisonRow {
  formula: string;
  productSlug: string;
  keyActives: string;
  bestFor: string;
  sizeAndPrice: string;
  rating: string;
}

export interface EditorialArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  directAnswer?: string;
  keyTakeaways?: string[];
  comparisonRows?: EditorialComparisonRow[];
  content: string[];
  readTimeMinutes: number;
  author: string;
  authorCredentials?: string;
  reviewerName?: string;
  reviewerCredentials?: string;
  publishedAt: string;
  updatedAt?: string;
  lastReviewedAt?: string;
  status: "published" | "draft";
  imageUrl: string;
  relatedProductSlugs: string[];
  sources?: Array<{ label: string; url: string }>;
  faqs?: ProductFAQ[];
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  skinType?: string;
  verifiedPurchase: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: "percentage" | "fixed_paise";
  value: number;
  minOrderPaise: number;
  maxDiscountPaise?: number;
  isActive: boolean;
  expiresAt?: string;
  used?: boolean;
  assignedEmail?: string;
}

export interface GstDetails {
  companyName: string;
  gstin: string;
}

export interface FreeGiftItem {
  productId: string;
  variantId: string;
  name: string;
  size: string;
  pricePaise: 0;
  isGift: true;
  imageUrl?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  variantName: string;
  size: string;
  sku: string;
  imageUrl: string;
  unitPricePaise: number;
  compareAtPricePaise?: number;
  quantity: number;
}

export interface CartTotals {
  subtotalPaise: number;
  discountPaise: number;
  prepaidDiscountPaise?: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  freeShippingThresholdPaise: number;
  amountToFreeShippingPaise: number;
}

export interface Cart {
  id: string;
  customerUid?: string;
  items: CartItem[];
  couponCode?: string;
  updatedAt: string;
}

export type OrderStatus =
  | "pending_payment"
  | "payment_processing"
  | "paid"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "delivery_failed"
  | "cancelled"
  | "refund_pending"
  | "partially_refunded"
  | "refunded"
  | "payment_failed";

export interface ShippingAddress {
  name: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: "IN";
  gstDetails?: GstDetails | null;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  sku: string;
  productName: string;
  variantName: string;
  size: string;
  imageUrl: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

export interface OrderStatusEvent {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  actor: string;
  source: "checkout" | "payment_verify" | "webhook" | "admin" | "system";
  reason: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid?: string;
  guestEmail: string;
  status: OrderStatus;
  currency: CurrencyCode;
  couponCode?: string;
  items: OrderItemSnapshot[];
  totals: {
    subtotalPaise: number;
    discountPaise: number;
    shippingPaise: number;
    taxPaise: number;
    totalPaise: number;
  };
  shippingAddressSnapshot: ShippingAddress;
  payment: {
    provider: "cashfree" | "cashfree_proxy" | "payu_direct" | "payu_proxy" | "razorpay_proxy" | "razorpay" | "razorpay_sandbox";
    proxyDomain?: string;
    providerOrderId?: string;
    providerPaymentId?: string;
    status: "pending" | "authorized" | "captured" | "failed" | "refunded";
  };
  shipment?: {
    provider?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    status?: string;
  };
  statusHistory: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: string;
  timestamp: string;
}
