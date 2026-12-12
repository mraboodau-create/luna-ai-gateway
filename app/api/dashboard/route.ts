import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireUser();
    const [totalRequests, successfulRequests, failedRequests, tokenUsage, activeApiKeys, recentRequests] = await Promise.all([
      db.apiRequest.count({ where: { userId: user.id } }),
      db.apiRequest.count({ where: { userId: user.id, success: true } }),
      db.apiRequest.count({ where: { userId: user.id, success: false } }),
      db.usageLog.aggregate({ where: { userId: user.id }, _sum: { totalTokens: true } }),
      db.apiKey.count({ where: { userId: user.id, status: "ACTIVE" } }),
      db.apiRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, path: true, model: true, statusCode: true, success: true, totalTokens: true, durationMs: true, createdAt: true } })
    ]);
    return NextResponse.json({ totalRequests, successfulRequests, failedRequests, tokenUsage: tokenUsage._sum.totalTokens || 0, activeApiKeys, lastActivity: recentRequests[0]?.createdAt || null, recentRequests });
  } catch { return NextResponse.json({ error: "تسجيل الدخول مطلوب." }, { status: 401 }); }
}
