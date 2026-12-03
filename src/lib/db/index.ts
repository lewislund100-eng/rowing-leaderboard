import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const g = globalThis as unknown as { _sql?: ReturnType<typeof postgres> };
const sql = (g._sql ??= postgres(process.env.DATABASE_URL!));
export const db = drizzle(sql, { schema });
