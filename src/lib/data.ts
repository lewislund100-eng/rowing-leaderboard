import type { Athlete, Workout } from "./types";

export const athletes: Athlete[] = [
  "Maya Okafor", "Tom Haldane", "Priya Nair", "Jack Whitlow",
  "Elena Rossi", "Sam Brightwell", "Ola Berg", "Chris Delaney",
].map((name, i) => ({ id: `a${i + 1}`, name }));

// Deterministic mock data. Replace with DB queries fed by the sync/webhook routes.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const H = 3_600_000;
const titles = ["Morning 4x1000m", "Steady State UT2", "Sunday long row", "Pyramid 500s", "Recovery paddle", "Tuesday 5k"];
const dists = [2000, 4000, 5000, 6000, 8000, 10000, 16000];

export const workouts: Workout[] = [];
athletes.forEach((a, ai) => {
  for (let i = 0; i < 14; i++) {
    const meters = dists[Math.floor(rnd() * dists.length)];
    const sec500 = 100 + ai * 3 + rnd() * 20;
    const water = rnd() < 0.3;
    const start = new Date(Date.now() - (i * 20 + rnd() * 18) * H).toISOString();
    const w: Workout = {
      id: `w${a.id}-${i}`, athleteId: a.id, title: titles[Math.floor(rnd() * titles.length)],
      source: water ? "strava" : "concept2", sport: water ? "Rowing" : "rower",
      verified: true, start, meters, seconds: (meters / 500) * sec500,
      spm: Math.round(18 + rnd() * 12), kudos: Math.floor(rnd() * 15),
    };
    workouts.push(w);
    // Same erg row also synced to Strava -> must be deduped
    if (!water && i % 5 === 0) {
      workouts.push({ ...w, id: w.id + "-strava", source: "strava", sport: "VirtualRow", start: new Date(+new Date(w.start) + 30_000).toISOString(), kudos: 0 });
    }
  }
});
// Manual / unverified entry: shown in feed flagged, never ranked
workouts.push({ id: "manual-1", athleteId: "a4", title: "Manual entry (unverified)", source: "strava", sport: "Rowing", verified: false, start: new Date().toISOString(), meters: 50000, seconds: 18000, kudos: 0 });

export const getAthlete = (id: string) => athletes.find((a) => a.id === id);
