import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { connections } from "@/lib/db/schema";
import { fetchWorkouts } from "@/lib/providers";
import { getAccessToken } from "@/lib/tokens";
import { ingest } from "@/lib/ingest";

/** Polling sync for Concept2 (and a safety net for Strava). Call every ~15 min with `Authorization: Bearer $CRON_SECRET`. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("unauthorized", { status: 401 });
  let synced = 0;
  for (const c of await db.select().from(connections)) {
    try { await ingest(await fetchWorkouts(c.provider, await getAccessToken(c), c.userId, new Date(Date.now() - 14 * 86_400_000))); synced++; }
    catch (err) { console.error("sync failed", c.provider, err); }
  }
  return NextResponse.json({ synced });
}
