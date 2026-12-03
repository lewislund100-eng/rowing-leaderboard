/* eslint-disable @typescript-eslint/no-explicit-any -- external API payloads */
import type { NewWorkout } from "./db/schema";

export type ProviderKey = "strava" | "concept2";

export const providers = {
  strava: {
    authorize: "https://www.strava.com/oauth/authorize",
    token: "https://www.strava.com/oauth/token",
    scope: "read,activity:read",
    id: () => process.env.STRAVA_CLIENT_ID ?? "",
    secret: () => process.env.STRAVA_CLIENT_SECRET ?? "",
  },
  concept2: {
    authorize: "https://log.concept2.com/oauth/authorize",
    token: "https://log.concept2.com/oauth/access_token",
    scope: "user:read,results:read",
    id: () => process.env.C2_CLIENT_ID ?? "",
    secret: () => process.env.C2_CLIENT_SECRET ?? "",
  },
} as const;

const STRAVA_ROWING = new Set(["Rowing", "VirtualRow"]);

/** Initial backfill. Only API data comes through here, so every row is verified. */
export async function fetchWorkouts(p: ProviderKey, token: string, userId: string): Promise<NewWorkout[]> {
  const headers = { Authorization: `Bearer ${token}` };
  if (p === "strava") {
    const r = await fetch("https://www.strava.com/api/v3/athlete/activities?per_page=100", { headers });
    if (!r.ok) throw new Error(`Strava ${r.status}`);
    const acts: any[] = await r.json();
    return acts
      .filter((a) => STRAVA_ROWING.has(a.sport_type ?? a.type))
      .map((a) => ({
        userId, source: "strava", externalId: String(a.id), sport: a.sport_type ?? a.type,
        title: a.name, startedAt: new Date(a.start_date), meters: Math.round(a.distance),
        seconds: a.moving_time, spm: a.average_cadence ? Math.round(a.average_cadence) : null,
      }));
  }
  const r = await fetch("https://log.concept2.com/api/users/me/results?type=rower&number=250", { headers });
  if (!r.ok) throw new Error(`Concept2 ${r.status}`);
  const { data }: { data: any[] } = await r.json();
  return data.map((x) => ({
    userId, source: "concept2", externalId: String(x.id), sport: "rower",
    title: x.comments || x.workout_type || "Concept2 row",
    // date_utc preferred; C2 `time` is in tenths of a second
    startedAt: new Date(String(x.date_utc ?? x.date).replace(" ", "T") + (x.date_utc ? "Z" : "")),
    meters: x.distance, seconds: x.time / 10, spm: x.stroke_rate ?? null,
  }));
}
