import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/auth/admin-guard";
import { recordAuditLog, updateReviewStatus } from "@/lib/firestore/repository";

const schema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await verifyAdminRequest(req);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review status" }, { status: 400 });
  }

  const review = await updateReviewStatus(id, parsed.data.status);
  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: "review.moderate",
    resourceType: "review",
    resourceId: id,
    details: `Set review status to ${parsed.data.status}`,
  });

  return NextResponse.json({ review });
}
