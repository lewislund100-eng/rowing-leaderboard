export const fmtMeters = (m: number) => Math.round(m).toLocaleString("en-GB");
export function fmtTime(s: number) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(sec)}` : `${m}:${p(sec)}`;
}
/** seconds per 500m -> m:ss.t */
export function fmtPace(sec500: number) {
  if (!isFinite(sec500) || sec500 <= 0) return "–";
  const m = Math.floor(sec500 / 60), s = sec500 - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
}
export const pace500 = (seconds: number, meters: number) => (meters ? seconds / (meters / 500) : 0);
export const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
