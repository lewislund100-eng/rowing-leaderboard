import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/** Any secret string of 32+ chars; hashed down to a 32-byte AES key. */
const key = () => {
  const s = process.env.TOKEN_ENC_KEY ?? "";
  if (s.length < 32) throw new Error("TOKEN_ENC_KEY must be 32+ chars (openssl rand -base64 32)");
  return createHash("sha256").update(s).digest();
};

/** AES-256-GCM. Output: v1:iv:tag:ciphertext (base64 parts). */
export function encrypt(text: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return "v1:" + [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(":");
}

export function decrypt(s: string): string {
  if (!s.startsWith("v1:")) return s; // legacy plaintext rows
  const [iv, tag, enc] = s.slice(3).split(":").map((x) => Buffer.from(x, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}
