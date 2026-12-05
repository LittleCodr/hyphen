import { NextResponse } from "next/server";
import { listOrders } from "@/lib/firestore/repository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email")?.toLowerCase();
  const orders = await listOrders();
  const filtered = email
    ? orders.filter((o) => o.guestEmail.toLowerCase() === email)
    : orders;
  return NextResponse.json({ orders: filtered });
}
