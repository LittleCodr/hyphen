import { z } from "zod";

export const shippingAddressSchema = z.object({
  name: z.string().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Enter a valid email address"),
  addressLine1: z.string().min(5, "Street address is required").max(200),
  addressLine2: z.string().max(200).optional(),
  city: z.string().min(2, "City is required").max(80),
  state: z.string().min(2, "State is required").max(80),
  postalCode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  country: z.literal("IN"),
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
