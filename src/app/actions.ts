"use server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { kudos } from "@/lib/db/schema";
import { hasDb } from "@/lib/queries";
import { getUserId } from "@/lib/session";

/** Toggle kudos. ok:false => caller falls back to local-only state (demo mode / logged out). */
export async function toggleKudos(workoutId: string): Promise<{ ok: boolean; on?: boolean; count?: number }> {
  const userId = await getUserId();
  if (!hasDb() || !userId) return { ok: false };
  const where = and(eq(kudos.workoutId, workoutId), eq(kudos.userId, userId));
  const [existing] = await db.select().from(kudos).where(where);
  if (existing) await db.delete(kudos).where(where);
  else await db.insert(kudos).values({ workoutId, userId }).onConflictDoNothing();
  const [{ n }] = await db.select({ n: sql<number>`count(*)`.mapWith(Number) }).from(kudos).where(eq(kudos.workoutId, workoutId));
  return { ok: true, on: !existing, count: n };
}
