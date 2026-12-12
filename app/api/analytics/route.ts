import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() { try { const user = await requireUser(); const rows = await db.apiRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30, select: { createdAt: true, totalTokens: true, success: true } }); return NextResponse.json({ points: rows.reverse() }); } catch { return NextResponse.json({ error: "تسجيل الدخول مطلوب." }, { status: 401 }); } }
