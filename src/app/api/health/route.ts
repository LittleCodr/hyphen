import { NextResponse } from "next/server";
import { getDataSourceMode } from "@/lib/firestore/repository";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: getDataSourceMode(),
    timestamp: new Date().toISOString(),
  });
}
