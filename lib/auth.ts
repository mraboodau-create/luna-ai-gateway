import { cookies } from "next/headers";
import { db } from "./db";
import { hashApiKey, randomToken } from "./crypto";

export const SESSION_COOKIE = "luna_session";
const SESSION_DAYS = 14;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.LUNA_ALLOW_INSECURE_COOKIES !== "true",
    sameSite: "none" as const,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60
  };
}

export async function createSession(userId: string) {
  const token = randomToken(32);
  await db.session.create({
    data: {
      userId,
      tokenHash: hashApiKey(token),
      expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
    }
  });
  cookies().set(SESSION_COOKIE, token, cookieOptions());
}

export async function clearSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashApiKey(token) } });
  cookies().set(SESSION_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export async function getCurrentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashApiKey(token) },
    include: { user: true }
  });
  if (!session || session.expiresAt < new Date() || session.user.status !== "ACTIVE") return null;
  return session.user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}
