import { and, eq, gte, isNull, lte, ne } from "drizzle-orm";
import { db } from "./db";
import { workouts, type NewWorkout } from "./db/schema";

/**
 * Insert API workouts (idempotent on source+externalId), then flag cross-source duplicates:
 * same user, start within 2 min, distance within 1% (min 10 m). Concept2 copy is kept.
 * Call this from the OAuth backfill AND from both webhook handlers.
 */
export async function ingest(rows: NewWorkout[]) {
  for (const w of rows) {
    const [row] = await db.insert(workouts).values({ ...w, verified: true }).onConflictDoNothing().returning();
    if (!row) continue;
    const twins = await db.select().from(workouts).where(and(
      eq(workouts.userId, row.userId), ne(workouts.source, row.source), ne(workouts.id, row.id),
      isNull(workouts.duplicateOf),
      gte(workouts.startedAt, new Date(+row.startedAt - 120_000)),
      lte(workouts.startedAt, new Date(+row.startedAt + 120_000)),
    ));
    const twin = twins.find((t) => Math.abs(t.meters - row.meters) <= Math.max(10, t.meters * 0.01));
    if (!twin) continue;
    const drop = row.source === "concept2" ? twin : row;
    const keep = drop === row ? twin : row;
    await db.update(workouts).set({ duplicateOf: keep.id }).where(eq(workouts.id, drop.id));
  }
}
