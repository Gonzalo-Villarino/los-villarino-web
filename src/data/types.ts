export type Bi = string | string[];

export type CountrySlug =
  | "argentina"
  | "brasil"
  | "chile"
  | "cuba"
  | "espana"
  | "eeuu"
  | "filipinas"
  | "mexico"
  | "peru"
  | "uruguay";

export interface LinkT {
  url?: string;
  file?: string;
  to?: "country" | "home" | "ciencia" | "paises" | "siglo";
  slug?: string;
  hash?: string;
}

export interface RElem {
  g: string;
  c?: string;
  id?: string;
  k?: RNode[];
  l?: LinkT | null;
  key?: string;
  imgs?: RElem[];
  src?: string;
  alt?: Bi;
  html?: string;
  tr?: string[][];
  filter?: string;
  kind?: string;
  scope?: string;
}
export type RNode = string | string[] | RElem;

export interface Artwork {
  title: Bi;
  note: Bi;
  url: string;
  imgs: string[];
}
export interface Person {
  who: Bi;
  where: Bi;
  rel: Bi;
  note: Bi;
  sources: { label: Bi; l: LinkT | null }[];
}
export interface DocRow {
  year: string;
  country: string;
  category: Bi;
  title: Bi;
  entry: LinkT | null;
  cite: Bi;
  url: string;
  image?: string;
}
export interface RecordT {
  id: string;
  year: string;
  kind: Bi;
  title: Bi;
  text: Bi;
  label: Bi | null;
  note: Bi | null;
  image: string;
  summary: Bi;
  quote: Bi;
  reading: Bi;
  source: { label: Bi; url: string };
}
export interface PlaceT {
  over: Bi;
  title: Bi;
  text: Bi;
  refs: { label: Bi; l: LinkT }[];
  slug: CountrySlug;
}
export interface ProfileT {
  id: string;
  over: Bi;
  name: Bi;
  knownAs?: string;
  degree?: string;
  text: Bi[];
  links: { label: Bi; url: string }[];
}
export interface HomeData {
  records: RecordT[];
  recordsIntro: { over: Bi; h2: Bi; lead: Bi };
  timeline: { year: string; label: Bi; l: LinkT }[];
  timelineNote: Bi;
  reading: RElem;
  townnote: RElem;
  places: PlaceT[];
  map: { over: Bi; h2: Bi; note: Bi };
  surname: {
    over: Bi;
    h2: Bi;
    body: RElem[];
    refs: RElem;
    barsTitle: Bi;
    barsOver: Bi;
    bars: { slug: CountrySlug; n: number }[];
    caption: RElem;
  };
  sources: { over: Bi; h2: Bi; items: RElem[] };
  siglo: { over: Bi; h2: Bi; profiles: ProfileT[] };
  siglo_lead: Bi;
  hero: { alt: Bi };
}
export interface CountryData {
  slug: CountrySlug;
  h1: Bi;
  desc: Bi;
  blocks: RElem[];
}
export interface ScienceData {
  blocks: RElem[];
  nav: { label: Bi; l: LinkT }[];
}
