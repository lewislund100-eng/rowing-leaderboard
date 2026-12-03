import { notFound } from "next/navigation";
import { getData } from "@/lib/queries";
import { personalBests, rankable } from "@/lib/verify";
import { fmtMeters, fmtPace, fmtTime, pace500 } from "@/lib/format";
import Avatar from "@/components/Avatar";
import WorkoutCard from "@/components/WorkoutCard";

export default async function AthletePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { athletes, workouts } = await getData();
  const a = athletes.find((x) => x.id === id);
  if (!a) notFound();
  const mine = workouts.filter((w) => w.athleteId === id).sort((x, y) => +new Date(y.start) - +new Date(x.start));
  const ranked = rankable(mine);
  const total = ranked.reduce((s, w) => s + w.meters, 0);
  const pb = personalBests(ranked);
  const tile = (l: string, v: string, sub?: string) => (
    <div key={l} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="text-[10px] uppercase tracking-wider text-zinc-500">{l}</div>
      <div className="text-2xl font-black tabular-nums">{v}</div>
      {sub && <div className="text-xs tabular-nums text-zinc-500">{sub}</div>}
    </div>
  );
  return (
    <div>
      <div className="mb-6 flex items-center gap-4"><Avatar name={a.name} size={64} /><h1 className="text-3xl font-black">{a.name}</h1></div>
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {tile("Verified meters", fmtMeters(total))}
        {(["2k", "5k", "6k"] as const).map((k) => tile(`${k} PB`, pb[k] ? fmtTime(pb[k]!.seconds) : "–", pb[k] ? `${fmtPace(pace500(pb[k]!.seconds, pb[k]!.meters))} /500m` : undefined))}
        {tile("Longest row", pb.longest ? `${fmtMeters(pb.longest.meters)} m` : "–")}
      </div>
      <h2 className="mb-3 text-xl font-black">Workout history</h2>
      <div className="grid gap-3 md:grid-cols-2">{mine.map((w) => <WorkoutCard key={w.id} w={w} athlete={a} />)}</div>
    </div>
  );
}
