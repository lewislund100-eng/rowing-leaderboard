import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { connections } from "@/lib/db/schema";
import { fetchWorkouts, providers, type ProviderKey } from "@/lib/providers";
import { encrypt } from "@/lib/crypto";
import { ingest } from "@/lib/ingest";
import { getUserId } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const key = provider as ProviderKey;
  const p = providers[key];
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const saved = (await cookies()).get("oauth_state")?.value;
  if (!p || !code || !saved || url.searchParams.get("state") !== saved)
    return NextResponse.redirect(new URL("/connect?error=oauth", req.url));

  const userId = await getUserId();
  if (!userId) return NextResponse.redirect(new URL("/login", req.url));

  const res = await fetch(p.token, {
    method: "POST",
    body: new URLSearchParams({
      client_id: p.id(), client_secret: p.secret(), code, grant_type: "authorization_code",
      redirect_uri: `${url.origin}/api/oauth/${provider}/callback`,
    }),
  });
  if (!res.ok) return NextResponse.redirect(new URL("/connect?error=token", req.url));
  const t = await res.json();

  const values = {
    userId, provider: key,
    externalId: key === "strava" ? String(t.athlete?.id) : "me", // C2: swap for /users/me id if you want webhooks keyed by it
    accessToken: encrypt(t.access_token), refreshToken: t.refresh_token ? encrypt(t.refresh_token) : null,
    expiresAt: t.expires_at ? new Date(t.expires_at * 1000) : new Date(Date.now() + (t.expires_in ?? 0) * 1000),
  };
  await db.insert(connections).values(values).onConflictDoUpdate({
    target: [connections.userId, connections.provider],
    set: { accessToken: values.accessToken, refreshToken: values.refreshToken, expiresAt: values.expiresAt },
  });

  await ingest(await fetchWorkouts(key, t.access_token, userId)); // initial backfill, deduped
  return NextResponse.redirect(new URL(`/connect?connected=${provider}`, req.url));
}
