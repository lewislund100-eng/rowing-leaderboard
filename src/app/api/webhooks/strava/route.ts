/* eslint-disable @typescript-eslint/no-explicit-any -- external API payloads */
import { NextResponse, after } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { connections, workouts } from "@/lib/db/schema";
import { ingest } from "@/lib/ingest";
import { getAccessToken } from "@/lib/tokens";

const ROWING = new Set(["Rowing", "VirtualRow"]);

// Subscription handshake
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  if (u.get("hub.verify_token") !== process.env.STRAVA_VERIFY_TOKEN) return new NextResponse("forbidden", { status: 403 });
  return NextResponse.json({ "hub.challenge": u.get("hub.challenge") });
}

// Strava needs a 200 within 2s, so respond first and process afterwards.
export async function POST(req: Request) {
  const e = await req.json();
  after(async () => {
    try { await handle(e); } catch (err) { console.error("strava webhook", err); }
  });
  return NextResponse.json({ ok: true });
}

async function handle(e: any) {
  const owner = String(e.owner_id);
  const byOwner = and(eq(connections.provider, "strava"), eq(connections.externalId, owner));
  if (e.object_type === "athlete") {
    if (e.updates?.authorized === "false") await db.delete(connections).where(byOwner); // deauthorised
    return;
  }
  if (e.object_type !== "activity") return;
  const ext = String(e.object_id);
  if (e.aspect_type === "delete") {
    await db.delete(workouts).where(and(eq(workouts.source, "strava"), eq(workouts.externalId, ext)));
    return;
  }
  const [conn] = await db.select().from(connections).where(byOwner);
  if (!conn) return;
  const r = await fetch(`https://www.strava.com/api/v3/activities/${ext}`, { headers: { Authorization: `Bearer ${await getAccessToken(conn)}` } });
  if (!r.ok) return;
  const a = await r.json();
  const sport = a.sport_type ?? a.type;
  if (!ROWING.has(sport)) return; // only Rowing / VirtualRow are eligible
  const fields = { title: a.name, sport, meters: Math.round(a.distance), seconds: a.moving_time };
  await db.update(workouts).set(fields).where(and(eq(workouts.source, "strava"), eq(workouts.externalId, ext)));
  await ingest([{ ...fields, userId: conn.userId, source: "strava", externalId: ext, startedAt: new Date(a.start_date) }]);
}
