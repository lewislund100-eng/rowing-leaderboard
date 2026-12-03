"use client";
import { useState, useTransition } from "react";
import { toggleKudos } from "@/app/actions";

export default function Kudos({ id, initial }: { id: string; initial: number }) {
  const [on, setOn] = useState(false);
  const [count, setCount] = useState(initial);
  const [pending, start] = useTransition();
  const click = () => start(async () => {
    const r = await toggleKudos(id);
    if (r.ok) { setOn(!!r.on); setCount(r.count ?? count); }
    else { setOn(!on); setCount(count + (on ? -1 : 1)); } // demo / logged-out fallback
  });
  return (
    <button onClick={click} disabled={pending} aria-pressed={on}
      className={`rounded-full border px-3 py-1 text-sm tabular-nums transition disabled:opacity-60 ${on ? "border-lime-400 bg-lime-400 text-black" : "border-zinc-700 text-zinc-300 hover:border-lime-400"}`}>
      👊 {count}
    </button>
  );
}
