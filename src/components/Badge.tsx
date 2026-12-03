import type { Source } from "@/lib/types";
export default function Badge({ source, verified = true, long = false }: { source: Source; verified?: boolean; long?: boolean }) {
  if (!verified) return <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">Unverified</span>;
  const c2 = source === "concept2";
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${c2 ? "bg-sky-500/15 text-sky-300" : "bg-orange-500/15 text-orange-400"}`}>
      ✓ {long ? `Verified via ${c2 ? "Concept2" : "Strava"}` : c2 ? "C2" : "STRAVA"}
    </span>
  );
}
