import homeJson from "./home.json";
import docsJson from "./documents.json";
import artJson from "./artwork.json";
import peopleJson from "./people.json";
import sizesJson from "./image-sizes.json";
import worldJson from "./worldmap.json";
import type { Artwork, Bi, CountrySlug, DocRow, HomeData, Person } from "./types";

export const home = homeJson as unknown as HomeData;
export const documents = docsJson as unknown as DocRow[];
export const artwork = artJson as unknown as Record<string, Artwork>;
export const people = peopleJson as unknown as Record<string, Person>;
export const imageSizes = sizesJson as unknown as Record<string, number[]>;
export const world = worldJson as unknown as {
  w: number;
  h: number;
  land: string;
  countries: Record<CountrySlug, { d: string; cx: number; cy: number; bw: number; bh: number }>;
};

/** Alphabetical (Spanish) order used across the site. */
export const COUNTRIES: { slug: CountrySlug; name: Bi }[] = [
  { slug: "argentina", name: "Argentina" },
  { slug: "brasil", name: ["Brasil", "Brazil"] },
  { slug: "chile", name: "Chile" },
  { slug: "cuba", name: "Cuba" },
  { slug: "espana", name: ["España", "Spain"] },
  { slug: "eeuu", name: ["Estados Unidos", "United States"] },
  { slug: "filipinas", name: ["Filipinas", "Philippines"] },
  { slug: "mexico", name: ["México", "Mexico"] },
  { slug: "peru", name: ["Perú", "Peru"] },
  { slug: "uruguay", name: "Uruguay" },
];

export function isCountry(s: string): s is CountrySlug {
  return COUNTRIES.some((c) => c.slug === s);
}
export function countryName(slug: CountrySlug): Bi {
  return COUNTRIES.find((c) => c.slug === slug)?.name ?? slug;
}
/** Source rows name their country in Spanish. */
export function slugFromSpanishName(name: string): CountrySlug | undefined {
  return COUNTRIES.find((c) => (typeof c.name === "string" ? c.name : c.name[0]) === name)?.slug;
}

/** The public source edition uses published media from the archive and original publishers. */
export function imageUrl(file: string): string {
  if (file.startsWith("https://")) return file;
  return "https://los-villarino.lovable.app/images/" + encodeURIComponent(file);
}

/** Genetics imagery lives only on the Ciencia page. */
export const SCIENCE_ART = new Set([
  "migraciones",
  "mapm145",
  "mapm96",
  "ramas",
  "resultado",
  "snpm145",
  "snpm96",
  "snpm215",
  "snpm183",
]);

export const PAINTING_URL = imageUrl("valparaiso_1844.jpg");
