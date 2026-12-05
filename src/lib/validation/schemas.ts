import { z } from "zod";

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

const STATE_ALIASES: Record<string, string> = {
  "nct of delhi": "Delhi",
  "new delhi": "Delhi",
  "delhi": "Delhi",
  "orissa": "Odisha",
  "pondicherry": "Puducherry",
  "jammu & kashmir": "Jammu and Kashmir",
  "andaman & nicobar islands": "Andaman and Nicobar Islands",
  "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
  "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
  "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
};

export function normalizeIndianState(raw?: string | null): string {
  if (!raw) return "";
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (STATE_ALIASES[cleaned]) return STATE_ALIASES[cleaned]!;
  const matched = INDIAN_STATES.find((s) => s.toLowerCase() === cleaned);
  return matched || raw.trim();
}

export function cleanIndianPhone(raw?: string | null): string {
  const digits = (raw || "").replace(/\D/g, "");
  return digits.length > 10 && digits.startsWith("91")
    ? digits.slice(-10)
    : digits.slice(0, 10);
}

export function synthesizeFallbackEmail(phone: string): string {
  const clean = cleanIndianPhone(phone) || "guest";
  return `${clean}@customer.shophyphen.in`;
}

export function isValidOptionalEmail(raw?: string | null): boolean {
  const trimmed = (raw || "").trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export const gstDetailsSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required").max(160),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .min(15, "GSTIN must be at least 15 characters")
    .max(20, "Invalid GSTIN"),
});

export const shippingAddressSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Enter a valid email address"),
  addressLine1: z.string().trim().min(4, "Street address is required").max(200),
  addressLine2: z.string().max(200).optional(),
  landmark: z.string().max(180).optional(),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  postalCode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  country: z.literal("IN"),
  gstDetails: gstDetailsSchema.nullable().optional(),
});

export const checkoutItemInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const checkoutRequestSchema = z.object({
  items: z.array(checkoutItemInputSchema).min(1, "Cart cannot be empty"),
  couponCode: z.string().trim().toUpperCase().optional(),
  shippingAddress: shippingAddressSchema,
  idempotencyKey: z.string().min(8).max(128).optional(),
});

export const paymentVerifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const cashfreeVerifySchema = z.object({
  orderId: z.string().min(1),
  gatewayOrderId: z.string().optional(),
  cfOrderId: z.union([z.string(), z.number()]).optional(),
  paymentId: z.string().optional(),
});

export const reviewInputSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  body: z.string().min(10).max(1500),
  skinType: z.string().max(40).optional(),
});

export const pincodeSchema = z
  .string()
  .regex(/^\d{6}$/, "Enter a valid 6-digit Indian PIN code");
