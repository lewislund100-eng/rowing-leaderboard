import { NextResponse } from "next/server";

// Ingest a Concept2 result via the Logbook API, upsert as verified:true.
// Also run a cron fallback (e.g. every 15 min) polling /api/users/me/results.
export async function POST(req: Request) {
  const e = await req.json();
  void e; // TODO: map result -> Workout { source: "concept2", verified: true }
  return NextResponse.json({ ok: true });
}
