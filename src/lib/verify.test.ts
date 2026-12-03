import { describe, expect, it } from "vitest";
import { dedupe, isEligible, leaderboard, rangeStart } from "./verify";
import type { Workout } from "./types";

const base: Workout = { id: "1", athleteId: "a", title: "t", source: "concept2", sport: "rower", verified: true, start: "2026-12-02T08:00:00Z", meters: 5000, seconds: 1200, kudos: 0 };
const w = (o: Partial<Workout>): Workout => ({ ...base, ...o });

describe("verification", () => {
  it("rejects unverified and non-rowing Strava sports", () => {
    expect(isEligible(w({ verified: false }))).toBe(false);
    expect(isEligible(w({ source: "strava", sport: "Run" }))).toBe(false);
    expect(isEligible(w({ source: "strava", sport: "VirtualRow" }))).toBe(true);
  });
  it("dedupes a Concept2 row echoed to Strava, keeping Concept2", () => {
    const strava = w({ id: "2", source: "strava", sport: "VirtualRow", start: "2026-12-02T08:00:30Z", meters: 5004 });
    expect(dedupe([strava, base]).map((x) => x.id)).toEqual(["1"]);
  });
  it("keeps genuinely different rows", () => {
    expect(dedupe([base, w({ id: "3", start: "2026-12-02T09:00:00Z" })])).toHaveLength(2);
  });
  it("leaderboard ignores unverified meters", () => {
    const rows = leaderboard([base, w({ id: "9", verified: false, meters: 90000, start: new Date().toISOString() })], [{ id: "a", name: "A" }], "all", "all");
    expect(rows[0].meters).toBe(5000);
  });
  it("week resets on Monday", () => {
    expect(new Date(rangeStart("week", new Date("2026-12-03T12:00:00"))).getDay()).toBe(1);
  });
});
