import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserId } from "@/lib/session";
import { providers, type ProviderKey } from "@/lib/providers";

export async function GET(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const p = providers[provider as ProviderKey];
  if (!p) return NextResponse.json({ error: "unknown provider" }, { status: 404 });
  if (!(await getUserId())) return NextResponse.redirect(new URL("/login", req.url));
  const state = crypto.randomUUID();
  (await cookies()).set("oauth_state", state, { httpOnly: true, sameSite: "lax", maxAge: 600, path: "/" });
  const q = new URLSearchParams({
    client_id: p.id(), response_type: "code", scope: p.scope, state,
    redirect_uri: `${new URL(req.url).origin}/api/oauth/${provider}/callback`,
  });
  return NextResponse.redirect(`${p.authorize}?${q}`);
}
