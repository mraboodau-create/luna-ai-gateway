import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { syncUpstreamMetadata } from "@/lib/upstream";

export async function GET() {
  try { await requireAdmin(); await syncUpstreamMetadata(); return NextResponse.json({ keys: await db.upstreamKey.findMany({ orderBy: { slot: "asc" }, select: { slot: true, label: true, fingerprint: true, status: true, requestCount: true, errorCount: true, lastUsedAt: true, cooldownUntil: true } }) }); }
  catch { return NextResponse.json({ error: "صلاحية المدير مطلوبة." }, { status: 403 }); }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = z.object({ slot: z.number().int().min(1).max(5), status: z.enum(["ACTIVE", "INACTIVE", "DISABLED"]) }).parse(await request.json());
    await db.upstreamKey.update({ where: { slot: body.slot }, data: { status: body.status } });
    await db.auditLog.create({ data: { userId: admin.id, action: "UPSTREAM_STATUS_CHANGED", target: `slot:${body.slot}`, metadata: { status: body.status } } });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "تعذر تحديث حالة المفتاح." }, { status: 400 }); }
}
