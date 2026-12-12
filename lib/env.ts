export type UpstreamConfig = {
  baseUrl: string;
  model: string;
  keys: string[];
};

export function getUpstreamConfig(): UpstreamConfig {
  const keys = [1, 2, 3, 4, 5]
    .map((slot) => process.env[`LUNA_UPSTREAM_KEY_0${slot}`]?.trim())
    .filter((value): value is string => Boolean(value));
  const baseUrl = (process.env.LUNA_UPSTREAM_BASE_URL || "").replace(/\/$/, "");
  const model = process.env.LUNA_UPSTREAM_MODEL || "gpt-5.5";
  return { baseUrl, model, keys };
}

export function requireServerSecret(name: "LUNA_SESSION_SECRET" | "LUNA_ENCRYPTION_SECRET") {
  const value = process.env[name];
  if (!value || value.length < 32) throw new Error(`${name} is not configured with a strong value`);
  return value;
}
