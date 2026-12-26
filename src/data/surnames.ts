import type { CountrySlug } from "./types";
import snapshot from "./forebears-2014-v1.json";

// Generated offline by analysis/analyze.py from the checksummed CSV. No live queries.
export type Place = CountrySlug | "china";
export type Frequency = readonly [count: number, oneIn: number, rank: number];
export const surnames = snapshot.world;
export type Surname = keyof typeof surnames;
export const surnameKeys: Surname[] = ["villarino", "pizarro", "garcia", "smith", "wang"];
export const forebears = (name: Surname, english: boolean) =>
  "https://forebears.io/" + (english ? "" : "es/") + "surnames/" + name;

export const frequency = snapshot.frequency as unknown as Record<Surname, Record<Place, Frequency>>;
export const otherVillarinos = snapshot.additional;
export const { analysis, full, sha256 } = snapshot;
