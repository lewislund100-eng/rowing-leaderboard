import { isNull, sql } from "drizzle-orm";
import { db } from "./db";
import { kudos, users, workouts } from "./db/schema";
import { athletes as mockAthletes, workouts as mockWorkouts } from "./data";
import type { Athlete, Workout } from "./types";

export const hasDb = () => !!process.env.DATABASE_URL;

/** Domain data for pages. Falls back to seeded mock data when DATABASE_URL is unset. */
export async function getData(): Promise<{ athletes: Athlete[]; workouts: Workout[] }> {
  if (!hasDb()) return { athletes: mockAthletes, workouts: mockWorkouts };
  const [us, ws] = await Promise.all([
    db.select({ id: users.id, name: users.name }).from(users),
    db.select({
      w: workouts,
      kudos: sql<number>`(select count(*) from ${kudos} where ${kudos.workoutId} = ${workouts.id})`.mapWith(Number),
    }).from(workouts).where(isNull(workouts.duplicateOf)), // duplicates never reach rankings or the feed
  ]);
  return {
    athletes: us,
    workouts: ws.map(({ w, kudos: k }) => ({
      id: w.id, athleteId: w.userId, title: w.title, source: w.source, sport: w.sport,
      verified: w.verified, start: w.startedAt.toISOString(), meters: w.meters,
      seconds: w.seconds, spm: w.spm ?? undefined, kudos: k,
    })),
  };
}
