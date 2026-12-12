import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() { try { const user = await requireUser(); const logs = await db.apiRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100, select: { id: true, path: true, model: true, statusCode: true, success: true, totalTokens: true, durationMs: true, createdAt: true, errorCode: true } }); return NextResponse.json({ logs }); } catch { return NextResponse.json({ error: "تسجيل الدخول مطلوب." }, { status: 401 }); } }
