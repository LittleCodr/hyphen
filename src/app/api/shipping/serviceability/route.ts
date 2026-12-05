import { NextResponse } from "next/server";
import { checkPincodeServiceability } from "@/lib/shipping/serviceability";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get("pincode") ?? "";
  const result = await checkPincodeServiceability(pincode);
  return NextResponse.json(result, { status: result.serviceable ? 200 : 400 });
}
