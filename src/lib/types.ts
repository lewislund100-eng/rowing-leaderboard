export type Source = "concept2" | "strava";
export type Kind = "erg" | "water";
export type Range = "week" | "month" | "all";
export type TypeFilter = "all" | Kind;

export interface Athlete { id: string; name: string }
export interface Workout {
  id: string;
  athleteId: string;
  title: string;
  source: Source;
  sport: string; // Strava: "Rowing" | "VirtualRow"; Concept2: "rower"
  verified: boolean; // true only when ingested via API/webhook
  start: string; // ISO
  meters: number;
  seconds: number;
  spm?: number;
  kudos: number;
}
