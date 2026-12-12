import argon2 from "argon2";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function hashApiKey(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function isValidApiKeyFormat(value: string) {
  return /^luna_sk_[A-Za-z0-9_-]{24,}$/.test(value);
}

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function hashPassword(password: string) {
  return argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

export async function verifyPassword(hash: string, password: string) {
  return argon2.verify(hash, password, { type: argon2.argon2id });
}

export function fingerprintSecret(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}
