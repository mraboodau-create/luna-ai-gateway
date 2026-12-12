import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authenticateApiKey } from "@/lib/api-auth";
import { getUpstreamConfig } from "@/lib/env";
import { markUpstream, selectUpstream, syncUpstreamMetadata } from "@/lib/upstream";
import { jsonError, unauthorized } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  model: z.string().min(1).max(120).optional(),
  messages: z.array(z.object({ role: z.enum(["system", "user", "assistant", "tool"]), content: z.any() })).min(1).max(200),
  temperature: z.number().min(0).max(2).optional(),
  max_tokens: z.number().int().min(1).max(128000).optional(),
  max_completion_tokens: z.number().int().min(1).max(128000).optional(),
  top_p: z.number().min(0).max(1).optional(),
  stop: z.union([z.string(), z.array(z.string())]).optional(),
  stream: z.boolean().optional(),
  response_format: z.record(z.any()).optional()
});

export async function POST(request: Request) {
  const apiKey = await authenticateApiKey(request);
  if (!apiKey) return unauthorized();
  const bucket = rateLimit(`api:${apiKey.userId}`, 60);
  if (!bucket.allowed) return NextResponse.json({ error: { message: "Rate limit exceeded.", type: "rate_limit_error", code: "rate_limit_exceeded" } }, { status: 429, headers: { "Retry-After": String(Math.ceil((bucket.resetAt - Date.now()) / 1000)) } });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid chat completion request.", 400);
  const { baseUrl, model: defaultModel, keys } = getUpstreamConfig();
  if (!baseUrl || !keys.length) return jsonError("The upstream provider is not configured.", 503, "upstream_not_configured");
  await syncUpstreamMetadata();
  const upstream = await selectUpstream();
  if (!upstream) return jsonError("No upstream key is currently available.", 503, "upstream_unavailable");
  const started = Date.now();
  const upstreamResponse = await fetch(`${baseUrl}/chat/completions`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${upstream.secret}` }, body: JSON.stringify({ ...parsed.data, model: parsed.data.model || defaultModel }), signal: AbortSignal.timeout(120000) }).catch(() => null);
  if (!upstreamResponse) { await markUpstream(upstream.id, { ok: false, status: 503 }); return jsonError("Upstream provider did not respond.", 503, "upstream_timeout"); }
  await markUpstream(upstream.id, { ok: upstreamResponse.ok, status: upstreamResponse.status, retryAfter: upstreamResponse.headers.get("retry-after") });
  if (parsed.data.stream && upstreamResponse.body) {
    await db.apiRequest.create({ data: { userId: apiKey.userId, apiKeyId: apiKey.id, upstreamKeyId: upstream.id, path: "/v1/chat/completions", model: parsed.data.model || defaultModel, statusCode: upstreamResponse.status, success: upstreamResponse.ok, durationMs: Date.now() - started, errorCode: upstreamResponse.ok ? null : `upstream_${upstreamResponse.status}` } });
    return new Response(upstreamResponse.body, { status: upstreamResponse.status, headers: { "content-type": upstreamResponse.headers.get("content-type") || "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" } });
  }
  const payload = await upstreamResponse.json().catch(() => ({ error: { message: "Invalid upstream response." } }));
  const usage = payload?.usage || {};
  await db.apiRequest.create({ data: { userId: apiKey.userId, apiKeyId: apiKey.id, upstreamKeyId: upstream.id, path: "/v1/chat/completions", model: parsed.data.model || defaultModel, statusCode: upstreamResponse.status, success: upstreamResponse.ok, promptTokens: Number(usage.prompt_tokens || 0), completionTokens: Number(usage.completion_tokens || 0), totalTokens: Number(usage.total_tokens || 0), durationMs: Date.now() - started, errorCode: upstreamResponse.ok ? null : `upstream_${upstreamResponse.status}` } });
  if (!upstreamResponse.ok) return NextResponse.json(payload, { status: upstreamResponse.status });
  return NextResponse.json(payload);
}
