import { cookies } from "next/headers";
/** PLACEHOLDER: reads a `uid` cookie. Swap for your real auth session before going live. */
export async function getUserId(): Promise<string | null> {
  return (await cookies()).get("uid")?.value ?? null;
}
