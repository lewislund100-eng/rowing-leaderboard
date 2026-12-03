// Placeholder UI: wire to Auth.js / Clerk / Supabase Auth (sign up + log in).
export default function Login() {
  return (
    <div className="mx-auto max-w-sm space-y-3">
      <h1 className="text-2xl font-black">Log in</h1>
      <input placeholder="Email" className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3" />
      <input placeholder="Password" type="password" className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3" />
      <button className="w-full rounded-lg bg-lime-400 p-3 font-semibold text-black">Log in</button>
    </div>
  );
}
