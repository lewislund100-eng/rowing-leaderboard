import { boolean, integer, pgTable, primaryKey, real, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const connections = pgTable("connections", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider", { enum: ["strava", "concept2"] }).notNull(),
  externalId: text("external_id").notNull(),
  accessToken: text("access_token").notNull(), // encrypt at rest in production
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
}, (t) => [unique().on(t.userId, t.provider), unique().on(t.provider, t.externalId)]);

export const workouts = pgTable("workouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  source: text("source", { enum: ["strava", "concept2"] }).notNull(),
  externalId: text("external_id").notNull(),
  sport: text("sport").notNull(), // "Rowing" | "VirtualRow" | "rower"
  title: text("title").notNull(),
  startedAt: timestamp("started_at").notNull(),
  meters: integer("meters").notNull(),
  seconds: real("seconds").notNull(),
  spm: integer("spm"),
  verified: boolean("verified").notNull().default(true), // only API ingest ever inserts rows
  duplicateOf: uuid("duplicate_of"), // set => excluded from rankings
}, (t) => [unique().on(t.source, t.externalId)]);

export const kudos = pgTable("kudos", {
  workoutId: uuid("workout_id").notNull().references(() => workouts.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.workoutId, t.userId] })]);

export type NewWorkout = typeof workouts.$inferInsert;
