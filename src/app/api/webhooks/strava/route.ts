import { NextResponse } from "next/server";

// Subscription handshake
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  if (u.get("hub.verify_token") !== process.env.STRAVA_VERIFY_TOKEN) return new NextResponse("forbidden", { status: 403 });
  return NextResponse.json({ "hub.challenge": u.get("hub.challenge") });
}

// Events: { object_type, object_id, aspect_type, owner_id }
export async function POST(req: Request) {
  const e = await req.json();
  if (e.object_type === "activity" && e.aspect_type === "create") {
    // TODO: fetch /activities/{id} with owner's token; keep only sport_type "Rowing" | "VirtualRow";
    // upsert as verified:true; run dedupe() against the athlete's Concept2 results.
  }
  return NextResponse.json({ ok: true });
}
