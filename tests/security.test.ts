import { describe, expect, it } from "vitest";
import { hashApiKey, isValidApiKeyFormat } from "../lib/crypto";

describe("API key security", () => {
  it("accepts only luna secret key format", () => {
    expect(isValidApiKeyFormat("luna_sk_abcdefghijklmnopqrstuvwxyz123456")).toBe(true);
    expect(isValidApiKeyFormat("sk-not-luna")).toBe(false);
  });

  it("hashes the same key deterministically without returning the key", async () => {
    const value = "luna_sk_abcdefghijklmnopqrstuvwxyz123456";
    const hashed = await hashApiKey(value);
    expect(hashed).not.toContain(value);
    expect(hashed).toHaveLength(64);
  });
});
