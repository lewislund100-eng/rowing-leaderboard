"use client";
import { useState } from "react";
export default function Kudos({ initial }: { initial: number }) {
  const [on, setOn] = useState(false);
  // TODO: POST /api/kudos with workout id + session user; optimistic here.
  return (
    <button onClick={() => setOn(!on)} aria-pressed={on}
      className={`rounded-full border px-3 py-1 text-sm tabular-nums transition ${on ? "border-lime-400 bg-lime-400 text-black" : "border-zinc-700 text-zinc-300 hover:border-lime-400"}`}>
      👊 {initial + (on ? 1 : 0)}
    </button>
  );
}
