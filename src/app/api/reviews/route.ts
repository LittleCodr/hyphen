import { NextResponse } from "next/server";
import { createReview, getProductById } from "@/lib/firestore/repository";
import { reviewInputSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reviewInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review data" },
        { status: 400 }
      );
    }

    const product = await getProductById(parsed.data.productId);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const review = await createReview({
      id: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: parsed.data.productId,
      authorName: parsed.data.authorName,
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      skinType: parsed.data.skinType,
      verifiedPurchase: false,
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}
