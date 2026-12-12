import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashApiKey, randomToken } from "@/lib/crypto";

const createSchema = z.object({ label: z.string().trim().min(1).max(80) });

export async function GET() {
  try {
    const user = await requireUser();
    const keys = await db.apiKey.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { id: true, label: true, keyPrefix: true, status: true, createdAt: true, lastUsedAt: true } });
    return NextResponse.json({ keys });
  } catch { return NextResponse.json({ error: "تسجيل الدخول مطلوب." }, { status: 401 }); }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "أدخل اسمًا للمفتاح." }, { status: 400 });
    const secret = `luna_sk_${randomToken(24)}`;
    const key = await db.apiKey.create({ data: { userId: user.id, label: parsed.data.label, keyPrefix: `${secret.slice(0, 16)}…`, keyHash: hashApiKey(secret) } });
    await db.auditLog.create({ data: { userId: user.id, action: "API_KEY_CREATED", target: key.id } });
    return NextResponse.json({ key: { id: key.id, label: key.label, secret, createdAt: key.createdAt }, warning: "احفظ هذا المفتاح الآن. لن يظهر مرة أخرى." }, { status: 201 });
  } catch { return NextResponse.json({ error: "تعذر إنشاء المفتاح." }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = z.object({ id: z.string(), status: z.enum(["ACTIVE", "DISABLED", "REVOKED"]) }).parse(await request.json());
    const key = await db.apiKey.updateMany({ where: { id: body.id, userId: user.id }, data: { status: body.status, revokedAt: body.status === "REVOKED" ? new Date() : undefined, disabledAt: body.status === "DISABLED" ? new Date() : undefined } });
    return key.count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "المفتاح غير موجود." }, { status: 404 });
  } catch { return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 }); }
}
