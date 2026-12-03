/* eslint-disable @typescript-eslint/no-explicit-any -- external API payloads */
import type { NewWorkout } from "./db/schema";

export type ProviderKey = "strava" | "concept2";

const c2Base = () => process.env.C2_BASE_URL ?? "https://log.concept2.com"; // dev: https://log-dev.concept2.com

export const providers = {
  strava: {
    get authorize() { return "https://www.strava.com/oauth/authorize"; },
    get token() { return "https://www.strava.com/oauth/token"; },
    scope: "read,activity:read",
    id: () => process.env.STRAVA_CLIENT_ID ?? "",
    secret: () => process.env.STRAVA_CLIENT_SECRET ?? "",
  },
  concept2: {
    get authorize() { return `${c2Base()}/oauth/authorize`; },
    get token() { return `${c2Base()}/oauth/access_token`; },
    scope: "user:read,results:read",
    id: () => process.env.C2_CLIENT_ID ?? "",
    secret: () => process.env.C2_CLIENT_SECRET ?? "",
  },
} as const;

const STRAVA_ROWING = new Set(["Rowing", "VirtualRow"]);

/** Pull workouts. `since` limits to recent ones (cron); omit for a full backfill. Only API data comes through, so rows are verified. */
export async function fetchWorkouts(p: ProviderKey, token: string, userId: string, since?: Date): Promise<NewWorkout[]> {
  const headers = { Authorization: `Bearer ${token}` };
  const out: NewWorkout[] = [];
  if (p === "strava") {
    for (let page = 1; page <= 5; page++) {
      const q = new URLSearchParams({ per_page: "200", page: String(page), ...(since ? { after: String(Math.floor(+since / 1000)) } : {}) });
      const r = await fetch(`https://www.strava.com/api/v3/athlete/activities?${q}`, { headers });
      if (!r.ok) throw new Error(`Strava ${r.status}`);
      const acts: any[] = await r.json();
      for (const a of acts) {
        const sport = a.sport_type ?? a.type;
        if (!STRAVA_ROWING.has(sport)) continue;
        out.push({
          userId, source: "strava", externalId: String(a.id), sport, title: a.name, startedAt: new Date(a.start_date),
          meters: Math.round(a.distance), seconds: a.moving_time, spm: a.average_cadence ? Math.round(a.average_cadence) : null,
        });
      }
      if (acts.length < 200) break;
    }
    return out;
  }
  const base = c2Base();
  let url: string | null = `${base}/api/users/me/results?type=rower&per_page=250${since ? `&from=${since.toISOString().slice(0, 10)}` : ""}`;
  for (let page = 0; url && page < 5; page++) {
    const r: Response = await fetch(url, { headers });
    if (!r.ok) throw new Error(`Concept2 ${r.status}`);
    const j = await r.json();
    for (const x of j.data as any[]) {
      out.push({
        userId, source: "concept2", externalId: String(x.id), sport: "rower",
        title: x.comments || x.workout_type || "Concept2 row",
        // date_utc preferred; C2 `time` is tenths of a second
        startedAt: new Date(String(x.date_utc ?? x.date).replace(" ", "T") + (x.date_utc ? "Z" : "")),
        meters: x.distance, seconds: x.time / 10, spm: x.stroke_rate ?? null,
      });
    }
    const next: string | null = j.meta?.pagination?.links?.next ?? null;
    url = next && next.startsWith(base) ? next : null; // never send the token to another host
  }
  return out;
}
