import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, n: number) => Promise<Buffer>;

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt, 64)).toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash ?? "", "hex");
  const actual = await scrypt(pw, Buffer.from(salt ?? "", "hex"), 64);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET (32+ chars) is required");
  return s;
};
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");
export const SESSION_DAYS = 30;

/** Signed, expiring cookie value: userId.expiryMs.signature */
export function signSession(userId: string) {
  const body = `${userId}.${Date.now() + SESSION_DAYS * 86_400_000}`;
  return `${body}.${sign(body)}`;
}

export function readSession(token?: string): string | null {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  const body = token.slice(0, i);
  const a = Buffer.from(token.slice(i + 1)), b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const [uid, exp] = body.split(".");
  return Date.now() < Number(exp) ? uid : null;
}
