import { cookies } from "next/headers";
import { readSession } from "./auth";

export const SESSION_COOKIE = "session";

export async function getUserId(): Promise<string | null> {
  try { return readSession((await cookies()).get(SESSION_COOKIE)?.value); } catch { return null; }
}
