import Link from "next/link";
import { getData } from "@/lib/queries";
import { dedupe, leaderboard } from "@/lib/verify";
import { fmtMeters, fmtPace } from "@/lib/format";
import type { Range, TypeFilter } from "@/lib/types";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import WorkoutCard from "@/components/WorkoutCard";

const RANGES: [Range, string][] = [["week", "This Week"], ["month", "This Month"], ["all", "All-Time"]];
const TYPES: [TypeFilter, string][] = [["all", "All Rowing"], ["erg", "Indoor Erg"], ["water", "On-Water"]];
const podium = ["border-l-4 border-yellow-400 bg-yellow-400/5", "border-l-4 border-zinc-300 bg-zinc-300/5", "border-l-4 border-amber-700 bg-amber-700/10"];

export default async function Home({ searchParams }: { searchParams: Promise<{ range?: Range; type?: TypeFilter }> }) {
  const sp = await searchParams;
  const range = sp.range ?? "week", type = sp.type ?? "all";
  const { athletes, workouts } = await getData();
  const byId = new Map(athletes.map((a) => [a.id, a]));
  const rows = leaderboard(workouts, athletes, range, type);
  // Feed: dedupe so a C2→Strava double-sync appears once. Unverified shown but flagged.
  const feed = [...dedupe(workouts.filter((w) => w.verified)), ...workouts.filter((w) => !w.verified)]
    .sort((a, b) => +new Date(b.start) - +new Date(a.start)).slice(0, 20);
  const pill = (on: boolean) => `rounded-full px-3 py-1.5 text-sm whitespace-nowrap ${on ? "bg-lime-400 font-semibold text-black" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <section>
        <h1 className="mb-3 text-2xl font-black">Distance Leaderboard</h1>
        <div className="mb-2 flex gap-2 overflow-x-auto">
          {RANGES.map(([k, l]) => <Link key={k} href={`/?range=${k}&type=${type}`} className={pill(k === range)}>{l}</Link>)}
        </div>
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {TYPES.map(([k, l]) => <Link key={k} href={`/?range=${range}&type=${k}`} className={pill(k === type)}>{l}</Link>)}
        </div>
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[520px] text-sm tabular-nums">
            <thead className="bg-zinc-900 text-[11px] uppercase tracking-wider text-zinc-500">
              <tr><th className="p-3 text-left">#</th><th className="text-left">Athlete</th><th className="text-right">Meters</th><th className="text-right">Rows</th><th className="p-3 text-right">Avg /500m</th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.athlete.id} className={`border-t border-zinc-800 ${podium[i] ?? ""}`}>
                  <td className="p-3 text-lg font-black">{i + 1}</td>
                  <td>
                    <Link href={`/athlete/${r.athlete.id}`} className="flex items-center gap-2 py-2 hover:text-lime-400">
                      <Avatar name={r.athlete.name} size={32} />
                      <span className="font-medium">{r.athlete.name}</span>
                      {r.sources.map((s) => <Badge key={s} source={s} />)}
                    </Link>
                  </td>
                  <td className="text-right font-semibold">{fmtMeters(r.meters)}</td>
                  <td className="text-right">{r.count}</td>
                  <td className="p-3 text-right">{fmtPace(r.split)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="p-6 text-center text-zinc-500">No verified rows yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-black">Live Feed</h2>
        <div className="space-y-3">{feed.map((w) => <WorkoutCard key={w.id} w={w} athlete={byId.get(w.athleteId) ?? { id: w.athleteId, name: "Unknown" }} />)}</div>
      </section>
    </div>
  );
}
