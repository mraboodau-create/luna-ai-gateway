import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "LUNA AI GATEWAY",
    timestamp: new Date().toISOString()
  });
}
