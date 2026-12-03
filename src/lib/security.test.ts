import { describe, expect, it } from "vitest";
import { hashPassword, readSession, signSession, verifyPassword } from "./auth";
import { decrypt, encrypt } from "./crypto";

process.env.AUTH_SECRET = "x".repeat(40);
process.env.TOKEN_ENC_KEY = Buffer.alloc(32, 7).toString("base64");

describe("security helpers", () => {
  it("round-trips encrypted tokens and passes legacy plaintext through", () => {
    const e = encrypt("tok_123");
    expect(e).not.toContain("tok_123");
    expect(decrypt(e)).toBe("tok_123");
    expect(decrypt("plain")).toBe("plain");
  });
  it("verifies passwords", async () => {
    const h = await hashPassword("correct horse");
    expect(await verifyPassword("correct horse", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
  it("rejects tampered sessions", () => {
    const t = signSession("user-1");
    expect(readSession(t)).toBe("user-1");
    expect(readSession(t.replace("user-1", "user-2"))).toBeNull();
    expect(readSession(undefined)).toBeNull();
  });
});
