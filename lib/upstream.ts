import { db } from "./db";
import { fingerprintSecret } from "./crypto";
import { getUpstreamConfig } from "./env";

let cursor = 0;

type SelectedUpstream = { id: string; slot: number; secret: string };

export async function syncUpstreamMetadata() {
  const { keys } = getUpstreamConfig();
  await Promise.all(keys.map((secret, index) => db.upstreamKey.upsert({
    where: { slot: index + 1 },
    update: { fingerprint: fingerprintSecret(secret), status: "ACTIVE" },
    create: { slot: index + 1, label: `KEY ${String(index + 1).padStart(2, "0")}`, fingerprint: fingerprintSecret(secret) }
  })));
}

export async function selectUpstream(): Promise<SelectedUpstream | null> {
  const { keys } = getUpstreamConfig();
  if (!keys.length) return null;
  const metadata = await db.upstreamKey.findMany({ where: { status: "ACTIVE" }, orderBy: { slot: "asc" } });
  const available = metadata.filter((entry: { cooldownUntil: Date | null }) => !entry.cooldownUntil || entry.cooldownUntil <= new Date());
  if (!available.length) return null;
  for (let attempt = 0; attempt < available.length; attempt += 1) {
    const entry = available[(cursor + attempt) % available.length];
    const secret = keys[entry.slot - 1];
    if (secret) {
      cursor = (cursor + attempt + 1) % available.length;
      return { id: entry.id, slot: entry.slot, secret };
    }
  }
  return null;
}

export async function markUpstream(id: string, result: { ok: boolean; status: number; retryAfter?: string | null }) {
  const retrySeconds = Number(result.retryAfter || 0);
  const cooldownUntil = result.status === 429 && retrySeconds > 0
    ? new Date(Date.now() + Math.min(retrySeconds, 3600) * 1000)
    : undefined;
  await db.upstreamKey.update({
    where: { id },
    data: {
      requestCount: { increment: 1 },
      errorCount: result.ok ? undefined : { increment: 1 },
      lastUsedAt: new Date(),
      status: result.status === 401 || result.status === 403 ? "ERROR" : cooldownUntil ? "COOLDOWN" : result.ok ? "ACTIVE" : "ERROR",
      cooldownUntil
    }
  });
}

export async function upstreamHealth() {
  const { baseUrl, model, keys } = getUpstreamConfig();
  return { configured: Boolean(baseUrl && keys.length), keyCount: keys.length, baseUrl, model };
}
