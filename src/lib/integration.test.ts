import { describe, expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)("database integration", () => {
  it("ingests, dedupes across sources, excludes duplicates from the SQL leaderboard", async () => {
    process.env.DATABASE_URL = url;
    const { db } = await import("./db");
    const { users, workouts } = await import("./db/schema");
    const { ingest } = await import("./ingest");
    const { getLeaderboard, getFeed } = await import("./queries");
    const { eq } = await import("drizzle-orm");

    const [u] = await db.insert(users).values({ name: "Test Rower", email: `t${Date.now()}@x.dev` }).returning();
    const t = new Date();
    const base = { userId: u.id, title: "Row", startedAt: t, meters: 5000, seconds: 1200 };
    await ingest([{ ...base, source: "strava", externalId: "s1", sport: "VirtualRow" }]);
    await ingest([{ ...base, source: "concept2", externalId: "c1", sport: "rower", startedAt: new Date(+t + 20_000), meters: 5003 }]);
    await ingest([{ ...base, source: "concept2", externalId: "c1", sport: "rower" }]); // re-sync is idempotent

    const rows = await db.select().from(workouts).where(eq(workouts.userId, u.id));
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.source === "strava")?.duplicateOf).toBe(rows.find((r) => r.source === "concept2")?.id);

    const lb = (await getLeaderboard("all", "all")).find((r) => r.athlete.id === u.id)!;
    expect(lb.count).toBe(1);
    expect(lb.meters).toBe(5003);
    expect((await getLeaderboard("all", "water")).find((r) => r.athlete.id === u.id)).toBeUndefined();
    expect((await getFeed(50)).filter((f) => f.athlete.id === u.id)).toHaveLength(1);
    await db.delete(users).where(eq(users.id, u.id));
  });
});
