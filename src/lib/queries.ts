import { and, desc, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "./db";
import { kudos, users, workouts } from "./db/schema";
import { athletes as mockAthletes, workouts as mockWorkouts } from "./data";
import { dedupe, leaderboard, rangeStart } from "./verify";
import type { Athlete, Range, Source, TypeFilter, Workout } from "./types";

export const hasDb = () => !!process.env.DATABASE_URL;

const kudosCount = sql<number>`(select count(*) from ${kudos} where ${kudos.workoutId} = ${workouts.id})`.mapWith(Number);
const sel = { w: workouts, kudos: kudosCount, name: users.name };
type Row = { w: typeof workouts.$inferSelect; kudos: number; name: string };
const toWorkout = ({ w, kudos: k }: Row): Workout => ({
  id: w.id, athleteId: w.userId, title: w.title, source: w.source, sport: w.sport, verified: w.verified,
  start: w.startedAt.toISOString(), meters: w.meters, seconds: w.seconds, spm: w.spm ?? undefined, kudos: k,
});

/** Ranked leaderboard, aggregated in SQL. Duplicates and unverified rows never count. */
export async function getLeaderboard(range: Range, type: TypeFilter) {
  if (!hasDb()) return leaderboard(mockWorkouts, mockAthletes, range, type);
  const kind = type === "erg" ? or(eq(workouts.source, "concept2"), eq(workouts.sport, "VirtualRow"))
    : type === "water" ? and(eq(workouts.source, "strava"), eq(workouts.sport, "Rowing")) : undefined;
  const total = sql`sum(${workouts.meters})`;
  const rows = await db.select({
    id: users.id, name: users.name,
    meters: total.mapWith(Number), secs: sql`sum(${workouts.seconds})`.mapWith(Number),
    count: sql`count(*)`.mapWith(Number), sources: sql<string[]>`array_agg(distinct ${workouts.source})`,
  }).from(workouts).innerJoin(users, eq(users.id, workouts.userId)).where(and(
    eq(workouts.verified, true), isNull(workouts.duplicateOf),
    inArray(workouts.sport, ["Rowing", "VirtualRow", "rower"]),
    gte(workouts.startedAt, new Date(rangeStart(range))), kind,
  )).groupBy(users.id, users.name).orderBy(desc(total));
  return rows.map((r) => ({
    athlete: { id: r.id, name: r.name } as Athlete, meters: r.meters, count: r.count,
    split: r.meters ? r.secs / (r.meters / 500) : 0, sources: r.sources as Source[],
  }));
}

export async function getFeed(limit = 20): Promise<{ w: Workout; athlete: Athlete }[]> {
  if (!hasDb()) {
    const byId = new Map(mockAthletes.map((a) => [a.id, a]));
    return [...dedupe(mockWorkouts.filter((w) => w.verified)), ...mockWorkouts.filter((w) => !w.verified)]
      .sort((a, b) => +new Date(b.start) - +new Date(a.start)).slice(0, limit)
      .map((w) => ({ w, athlete: byId.get(w.athleteId)! }));
  }
  const rows = await db.select(sel).from(workouts).innerJoin(users, eq(users.id, workouts.userId))
    .where(isNull(workouts.duplicateOf)).orderBy(desc(workouts.startedAt)).limit(limit);
  return rows.map((r) => ({ w: toWorkout(r), athlete: { id: r.w.userId, name: r.name } }));
}

export async function getAthleteProfile(id: string): Promise<{ athlete: Athlete; workouts: Workout[] } | null> {
  if (!hasDb()) {
    const a = mockAthletes.find((x) => x.id === id);
    return a ? { athlete: a, workouts: mockWorkouts.filter((w) => w.athleteId === id).sort((x, y) => +new Date(y.start) - +new Date(x.start)) } : null;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [u] = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, id));
  if (!u) return null;
  const rows = await db.select(sel).from(workouts).innerJoin(users, eq(users.id, workouts.userId))
    .where(and(eq(workouts.userId, id), isNull(workouts.duplicateOf))).orderBy(desc(workouts.startedAt));
  return { athlete: u, workouts: rows.map(toWorkout) };
}
