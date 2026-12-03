export default function Connect() {
  const card = (p: string, name: string, desc: string) => (
    <a href={`/api/oauth/${p}`} className="block rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 hover:border-lime-400">
      <div className="text-lg font-bold">Connect {name}</div><div className="text-sm text-zinc-400">{desc}</div>
    </a>
  );
  return (
    <div className="mx-auto max-w-md space-y-3">
      <h1 className="text-2xl font-black">Connected Accounts</h1>
      {card("concept2", "Concept2 Logbook", "Erg workouts, verified at the source.")}
      {card("strava", "Strava", "Rowing and VirtualRow activities only.")}
      <p className="text-xs text-zinc-500">Manual entries are never ranked.</p>
    </div>
  );
}
