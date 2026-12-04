import catalogJson from "./catalog.json";
import type { Exhibit, RealityStatus } from "@/types/copilot";

export const FIRST_YEAR = 2006;
export const LAST_HISTORICAL_YEAR = 2026;
export const LAST_YEAR = 2046;

export const catalog = (catalogJson as Exhibit[])
  .slice()
  .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));

const byId = new Map(catalog.map((e) => [e.exhibit_id, e]));

export function getExhibit(id: string): Exhibit | undefined {
  return byId.get(id);
}

export function exhibitsOfYear(year: number): Exhibit[] {
  return catalog.filter((e) => e.year === year);
}

export function realityOfYear(year: number): RealityStatus {
  return year <= LAST_HISTORICAL_YEAR ? "historical" : "fictional_future";
}

export const YEARS: number[] = Array.from(
  { length: LAST_YEAR - FIRST_YEAR + 1 },
  (_, i) => FIRST_YEAR + i,
);

export const THEMES: string[] = Array.from(new Set(catalog.map((e) => e.category))).sort((a, b) =>
  a.localeCompare(b),
);

export const REALITY_LABEL: Record<RealityStatus, string> = {
  historical: "Fait historique · 2006–2026",
  fictional_future: "Projection fictive · 2027–2046",
};

export const REALITY_SHORT: Record<RealityStatus, string> = {
  historical: "Historique",
  fictional_future: "Projection fictive",
};

export const PLACEHOLDER_LABEL = "Horizon prospectif · À explorer";

const ROOMS: Record<string, string> = {
  A1: "Galerie du Vivant",
  A2: "Serre des Climats",
  B1: "Dôme des Étoiles",
  B2: "Atelier de la Matière",
  C1: "Fabrique Numérique",
  C2: "Agora",
};

export function roomLabel(roomId: string): string {
  const name = ROOMS[roomId];
  return name ? `Salle ${roomId} · ${name}` : `Salle ${roomId}`;
}

export const DEPTH_OPTIONS = [
  { value: "accessible", label: "Accessible" },
  { value: "intermediate", label: "Intermédiaire" },
  { value: "expert", label: "Expert" },
] as const;

/** Tunnel slots: one per year, plus the era gate between 2026 and 2027. */
export type TunnelSlot = { kind: "year"; year: number } | { kind: "gate" };

export const TUNNEL_SLOTS: TunnelSlot[] = YEARS.flatMap((year): TunnelSlot[] =>
  year === LAST_HISTORICAL_YEAR ? [{ kind: "year", year }, { kind: "gate" }] : [{ kind: "year", year }],
);

export function slotIndexOfYear(year: number): number {
  const offset = year - FIRST_YEAR;
  return year > LAST_HISTORICAL_YEAR ? offset + 1 : offset;
}

export function formatMinutes(minutes: number): string {
  return `${minutes} min`;
}
