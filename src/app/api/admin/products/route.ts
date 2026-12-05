import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import { getProductById, recordAuditLog, upsertProduct } from "@/lib/firestore/repository";

const patchSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  pricePaise: z.number().int().positive().optional(),
  stockOnHand: z.number().int().nonnegative().optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
});

export async function PATCH(req: Request) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product update" }, { status: 400 });
  }

  const product = await getProductById(parsed.data.productId);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (parsed.data.status) product.status = parsed.data.status;
  const variant = product.variants.find((v) => v.id === parsed.data.variantId);
  if (variant) {
    if (parsed.data.pricePaise !== undefined) {
      variant.pricePaise = parsed.data.pricePaise;
    }
    if (parsed.data.stockOnHand !== undefined) {
      variant.stockOnHand = parsed.data.stockOnHand;
      variant.isAvailable = variant.stockOnHand - variant.stockReserved > 0;
    }
  }
  product.updatedAt = new Date().toISOString();
  await upsertProduct(product);

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: "product.update",
    resourceType: "product",
    resourceId: product.id,
    details: `Updated ${product.name} (${parsed.data.variantId})`,
  });

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/products/${product.slug}`);

  return NextResponse.json({ product });
}
