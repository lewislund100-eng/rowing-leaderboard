import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "./auth/actions";
import { getUserId } from "@/lib/session";
import "./globals.css";

export const metadata: Metadata = { title: "ErgRank – Verified rowing leaderboard" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const signedIn = !!(await getUserId());
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-xl font-black tracking-tight">ERG<span className="text-lime-400">RANK</span></Link>
            <nav className="flex gap-2 text-sm">
              <Link href="/connect" className="rounded-full border border-zinc-700 px-3 py-1.5 hover:border-lime-400">Connect accounts</Link>
              {signedIn ? <form action={logout}><button className="rounded-full bg-lime-400 px-3 py-1.5 font-semibold text-black">Log out</button></form> : <Link href="/login" className="rounded-full bg-lime-400 px-3 py-1.5 font-semibold text-black">Log in</Link>}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
