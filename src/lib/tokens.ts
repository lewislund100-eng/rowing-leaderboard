import { eq } from "drizzle-orm";
import { db } from "./db";
import { connections } from "./db/schema";
import { decrypt, encrypt } from "./crypto";
import { providers } from "./providers";

type Connection = typeof connections.$inferSelect;

/** Returns a valid access token, refreshing (and persisting) it if within 60s of expiry. */
export async function getAccessToken(c: Connection): Promise<string> {
  if (!c.expiresAt || +c.expiresAt - Date.now() > 60_000) return decrypt(c.accessToken);
  const p = providers[c.provider];
  const res = await fetch(p.token, {
    method: "POST",
    body: new URLSearchParams({ client_id: p.id(), client_secret: p.secret(), grant_type: "refresh_token", refresh_token: decrypt(c.refreshToken ?? "") }),
  });
  if (!res.ok) throw new Error(`${c.provider} token refresh failed: ${res.status}`);
  const t = await res.json();
  await db.update(connections).set({
    accessToken: encrypt(t.access_token),
    refreshToken: t.refresh_token ? encrypt(t.refresh_token) : c.refreshToken,
    expiresAt: t.expires_at ? new Date(t.expires_at * 1000) : new Date(Date.now() + (t.expires_in ?? 3600) * 1000),
  }).where(eq(connections.id, c.id));
  return t.access_token as string;
}
