"use server";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, SESSION_DAYS, signSession, verifyPassword } from "@/lib/auth";
import { hasDb } from "@/lib/queries";
import { SESSION_COOKIE } from "@/lib/session";

type State = { error?: string } | null;

async function startSession(userId: string) {
  (await cookies()).set(SESSION_COOKIE, signSession(userId), {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: SESSION_DAYS * 86_400,
  });
}

export async function signup(_: State, fd: FormData): Promise<State> {
  if (!hasDb()) return { error: "Database not configured (set DATABASE_URL)." };
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter your name and a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (exists) return { error: "An account with that email already exists." };
  const [u] = await db.insert(users).values({ name, email, passwordHash: await hashPassword(password) }).returning({ id: users.id });
  await startSession(u.id);
  redirect("/connect");
}

export async function login(_: State, fd: FormData): Promise<State> {
  if (!hasDb()) return { error: "Database not configured (set DATABASE_URL)." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const [u] = await db.select().from(users).where(eq(users.email, email));
  const ok = u?.passwordHash && (await verifyPassword(String(fd.get("password") ?? ""), u.passwordHash));
  if (!u || !ok) return { error: "Incorrect email or password." }; // same message either way
  await startSession(u.id);
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
