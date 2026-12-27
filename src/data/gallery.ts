import { artwork } from "@/data";
import type { Bi, CountrySlug } from "./types";
import { stops } from "./place-stories";
import items from "./gallery.json";

export type Slide = {
  slug: CountrySlug;
  hash: string;
  name: Bi;
  line: Bi;
  caption: Bi;
  credit: Bi;
  source: string;
  photo?: string;
  fit?: boolean;
  portrait?: boolean;
  license?: { name: string; url: string };
} & ({ file: string; record?: never } | { record: "merced1789" | "naga1928"; file?: never });

// A stop shares its image and destination with the original six place buttons.
export const gallery: Slide[] = (items as (Slide | { stop: CountrySlug })[]).map((item) => {
  if (!("stop" in item)) return item;
  const place = stops.find((s) => s.slug === item.stop)!;
  const art = artwork[place.photo]!;
  return {
    ...place,
    source: art.url,
    file: art.imgs[0]!,
    ...(place.cc && {
      license: { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    }),
    ...(place.slug === "cuba" && {
      credit: ["Harris Brothers · Dominio público", "Harris Brothers · Public domain"],
    }),
  };
});

export function portraitFor(id: string) {
  return gallery.find((s) => s.portrait && s.hash === id);
}
