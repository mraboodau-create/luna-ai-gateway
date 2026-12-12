import { db } from "./db";
import { getUpstreamConfig } from "./env";

export type ModelInfo = { id: string; modelId: string; displayName: string; provider: string; capabilities: unknown; enabled: boolean; createdAt: Date };

export async function listModels(): Promise<ModelInfo[]> {
  try {
    const stored = await db.model.findMany({ where: { enabled: true }, orderBy: { modelId: "asc" } });
    if (stored.length) return stored;
  } catch {
    // A fresh database can be unavailable before the first schema push; use the configured model only.
  }
  const { model } = getUpstreamConfig();
  return [{ id: model, modelId: model, displayName: model, provider: "configured upstream", capabilities: { chat: true, streaming: true }, enabled: true, createdAt: new Date() }];
}
