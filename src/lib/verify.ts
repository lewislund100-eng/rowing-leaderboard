import type { Athlete, Kind, Range, TypeFilter, Workout } from "./types";
import { pace500 } from "./format";

const STRAVA_ROWING = new Set(["Rowing", "VirtualRow"]);

export const kindOf = (w: Workout): Kind =>
  w.source === "concept2" || w.sport === "VirtualRow" ? "erg" : "water";

/** Only API-synced Concept2 results, or Strava Rowing/VirtualRow, count. */
export const isEligible = (w: Workout) =>
  w.verified && (w.source === "concept2" || STRAVA_ROWING.has(w.sport));

/**
 * Same athlete, start within 2 min, distance within 1% (min 10 m) => same row.
 * Keep the Concept2 copy (source of truth), drop the Strava duplicate.
 */
export function dedupe(ws: Workout[]): Workout[] {
  const out: Workout[] = [];
  const ordered = [...ws].sort((a, b) => Number(b.source === "concept2") - Number(a.source === "concept2"));
  for (const w of ordered) {
    const dup = out.some(
      (k) =>
        k.athleteId === w.athleteId &&
        Math.abs(+new Date(k.start) - +new Date(w.start)) <= 120_000 &&
        Math.abs(k.meters - w.meters) <= Math.max(10, k.meters * 0.01),
    );
    if (!dup) out.push(w);
  }
  return out;
}

export const rankable = (ws: Workout[]) => dedupe(ws.filter(isEligible));

export function rangeStart(r: Range, now = new Date()): number {
  if (r === "all") return 0;
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (r === "month") d.setDate(1);
  else d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return +d;
}

export function inFilter(w: Workout, r: Range, t: TypeFilter) {
  return +new Date(w.start) >= rangeStart(r) && (t === "all" || kindOf(w) === t);
}

export function leaderboard(ws: Workout[], athletes: Athlete[], r: Range, t: TypeFilter) {
  const ranked = rankable(ws);
  const rows = athletes.map((a) => {
    const mine = ranked.filter((w) => w.athleteId === a.id && inFilter(w, r, t));
    const meters = mine.reduce((s, w) => s + w.meters, 0);
    const secs = mine.reduce((s, w) => s + w.seconds, 0);
    return { athlete: a, meters, count: mine.length, split: pace500(secs, meters), sources: [...new Set(mine.map((w) => w.source))] };
  });
  return rows.filter((r) => r.count).sort((a, b) => b.meters - a.meters);
}

export function personalBests(ws: Workout[]) {
  const best = (target: number) =>
    ws.filter((w) => Math.abs(w.meters - target) <= target * 0.005)
      .sort((a, b) => a.seconds - b.seconds)[0];
  return { "2k": best(2000), "5k": best(5000), "6k": best(6000), longest: [...ws].sort((a, b) => b.meters - a.meters)[0] };
}
