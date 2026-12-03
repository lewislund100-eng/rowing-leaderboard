import { initials } from "@/lib/format";
const hue = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
export default function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-black"
      style={{ width: size, height: size, fontSize: size / 2.8, background: `hsl(${hue(name)} 70% 62%)` }}>
      {initials(name)}
    </span>
  );
}
