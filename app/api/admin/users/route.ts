import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() { try { await requireAdmin(); return NextResponse.json({ users: await db.user.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, lastLoginAt: true } }) }); } catch { return NextResponse.json({ error: "صلاحية المدير مطلوبة." }, { status: 403 }); } }
export async function PATCH(request: Request) { try { const admin = await requireAdmin(); const body = z.object({ id: z.string(), status: z.enum(["ACTIVE", "SUSPENDED", "PENDING"]) }).parse(await request.json()); await db.user.update({ where: { id: body.id }, data: { status: body.status } }); await db.auditLog.create({ data: { userId: admin.id, action: "USER_STATUS_CHANGED", target: body.id, metadata: { status: body.status } } }); return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ error: "تعذر تحديث الحساب." }, { status: 400 }); } }
