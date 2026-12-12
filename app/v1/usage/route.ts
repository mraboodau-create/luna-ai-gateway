import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { unauthorized } from "@/lib/http";

export async function GET(request: Request) {
  const apiKey = await authenticateApiKey(request);
  if (!apiKey) return unauthorized();
  const [requests, tokens] = await Promise.all([db.apiRequest.count({ where: { userId: apiKey.userId } }), db.usageLog.aggregate({ where: { userId: apiKey.userId }, _sum: { totalTokens: true } })]);
  return NextResponse.json({ object: "usage", requests, total_tokens: tokens._sum.totalTokens || 0 });
}
