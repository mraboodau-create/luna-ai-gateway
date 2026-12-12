import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/crypto";
import { createSession } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2).max(120), email: z.string().email().max(191), password: z.string().min(10).max(128) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "البيانات غير صالحة. استخدم كلمة مرور من 10 محارف على الأقل." }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "هذا البريد مسجل مسبقًا." }, { status: 409 });
  const role = process.env.LUNA_ADMIN_EMAIL?.toLowerCase() === email && process.env.LUNA_ADMIN_PASSWORD === parsed.data.password ? "ADMIN" : "USER";
  const user = await db.user.create({ data: { name: parsed.data.name, email, passwordHash: await hashPassword(parsed.data.password), role } });
  await db.auditLog.create({ data: { userId: user.id, action: "ACCOUNT_CREATED", target: user.email } });
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } }, { status: 201 });
}
