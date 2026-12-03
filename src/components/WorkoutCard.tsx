import Link from "next/link";
import type { Athlete, Workout } from "@/lib/types";
import { fmtMeters, fmtPace, fmtTime, pace500 } from "@/lib/format";
import Avatar from "./Avatar";
import Badge from "./Badge";
import Kudos from "./Kudos";

export default function WorkoutCard({ w, athlete }: { w: Workout; athlete: Athlete }) {
  const stat = (l: string, v: string) => (
    <div><div className="text-[10px] uppercase tracking-wider text-zinc-500">{l}</div><div className="text-lg font-semibold tabular-nums">{v}</div></div>
  );
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center gap-3">
        <Avatar name={athlete.name} />
        <div className="min-w-0 flex-1">
          <Link href={`/athlete/${athlete.id}`} className="font-medium hover:text-lime-400">{athlete.name}</Link>
          <div className="text-xs text-zinc-500">{new Date(w.start).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</div>
        </div>
        <Badge source={w.source} verified={w.verified} long />
      </div>
      <h3 className="mt-3 font-semibold">{w.title}</h3>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {stat("Meters", fmtMeters(w.meters))}
        {stat("Time", fmtTime(w.seconds))}
        {stat("/500m", fmtPace(pace500(w.seconds, w.meters)))}
        {stat("SPM", w.spm ? String(w.spm) : "–")}
      </div>
      <div className="mt-3"><Kudos id={w.id} initial={w.kudos} /></div>
    </article>
  );
}
