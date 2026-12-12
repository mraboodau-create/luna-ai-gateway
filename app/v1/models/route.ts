import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { listModels } from "@/lib/models";
import { unauthorized } from "@/lib/http";

export async function GET(request: Request) {
  if (!(await authenticateApiKey(request))) return unauthorized();
  const models = await listModels();
  return NextResponse.json({ object: "list", data: models.map((model) => ({ id: model.modelId, object: "model", created: Math.floor(new Date(model.createdAt).getTime() / 1000), owned_by: model.provider })) });
}
