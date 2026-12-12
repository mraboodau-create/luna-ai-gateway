import { db } from "./db";
import { hashApiKey, isValidApiKeyFormat } from "./crypto";

export async function authenticateApiKey(request: Request) {
  const header = request.headers.get("authorization") || "";
  const [scheme, value] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !value || !isValidApiKeyFormat(value)) return null;
  const apiKey = await db.apiKey.findUnique({ where: { keyHash: hashApiKey(value) }, include: { user: true } });
  if (!apiKey || apiKey.status !== "ACTIVE" || apiKey.user.status !== "ACTIVE") return null;
  await db.apiKey.update({ where: { id: apiKey.id }, data: { lastUsedAt: new Date() } });
  return apiKey;
}
