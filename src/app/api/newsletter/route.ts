import { NextResponse } from "next/server";
import { z } from "zod";
import { addSubscriber } from "@/lib/firestore/repository";

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    await addSubscriber(parsed.data.email.toLowerCase());
    return NextResponse.json({ subscribed: true });
  } catch {
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
