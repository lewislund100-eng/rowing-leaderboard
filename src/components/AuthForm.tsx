"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, signup } from "@/app/auth/actions";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : signup, null);
  const input = "w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3";
  return (
    <form action={action} className="mx-auto max-w-sm space-y-3">
      <h1 className="text-2xl font-black">{mode === "login" ? "Log in" : "Create account"}</h1>
      {mode === "signup" && <input name="name" placeholder="Name" autoComplete="name" className={input} required />}
      {mode === "signup" && <input name="invite" placeholder="Invite code (if your club has one)" className={input} />}
      <input name="email" type="email" placeholder="Email" autoComplete="email" className={input} required />
      <input name="password" type="password" placeholder="Password (8+ chars)" autoComplete={mode === "login" ? "current-password" : "new-password"} className={input} required />
      {state?.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-lime-400 p-3 font-semibold text-black disabled:opacity-60">{mode === "login" ? "Log in" : "Sign up"}</button>
      <p className="text-sm text-zinc-400">
        {mode === "login" ? <>No account? <Link href="/signup" className="text-lime-400">Sign up</Link></> : <>Have an account? <Link href="/login" className="text-lime-400">Log in</Link></>}
      </p>
    </form>
  );
}
