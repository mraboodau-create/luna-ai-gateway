import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { unauthorized } from "@/lib/http";

export async function GET(request: Request) {
  const apiKey = await authenticateApiKey(request);
  if (!apiKey) return unauthorized();
  const [total, success, failed, tokens, keys] = await Promise.all([db.apiRequest.count({ where: { userId: apiKey.userId } }), db.apiRequest.count({ where: { userId: apiKey.userId, success: true } }), db.apiRequest.count({ where: { userId: apiKey.userId, success: false } }), db.usageLog.aggregate({ where: { userId: apiKey.userId }, _sum: { totalTokens: true } }), db.apiKey.count({ where: { userId: apiKey.userId, status: "ACTIVE" } })]);
  return NextResponse.json({ total_requests: total, successful_requests: success, failed_requests: failed, token_usage: tokens._sum.totalTokens || 0, active_api_keys: keys });
}
