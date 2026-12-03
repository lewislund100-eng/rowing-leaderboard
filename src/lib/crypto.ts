import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const key = () => {
  const k = Buffer.from(process.env.TOKEN_ENC_KEY ?? "", "base64");
  if (k.length !== 32) throw new Error("TOKEN_ENC_KEY must be 32 bytes, base64 (openssl rand -base64 32)");
  return k;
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
