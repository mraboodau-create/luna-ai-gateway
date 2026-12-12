import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { upstreamHealth } from "@/lib/upstream";

export async function GET() {
  try {
    await requireAdmin();
    const [users, activeUsers, requests, successful, tokens, upstreamKeys] = await Promise.all([
      db.user.count(), db.user.count({ where: { status: "ACTIVE" } }), db.apiRequest.count(), db.apiRequest.count({ where: { success: true } }), db.usageLog.aggregate({ _sum: { totalTokens: true } }), db.upstreamKey.findMany({ orderBy: { slot: "asc" }, select: { slot: true, label: true, fingerprint: true, status: true, requestCount: true, errorCount: true, lastUsedAt: true, cooldownUntil: true } })
    ]);
    return NextResponse.json({ users, activeUsers, requests, successful, failed: requests - successful, tokens: tokens._sum.totalTokens || 0, upstream: await upstreamHealth(), upstreamKeys });
  } catch { return NextResponse.json({ error: "صلاحية المدير مطلوبة." }, { status: 403 }); }
}
