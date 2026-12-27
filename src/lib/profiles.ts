import { COUNTRIES, home } from "@/data";
import type { CountrySlug } from "@/data/types";

function normalized(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function matches(text: string, query: string) {
  const key = normalized(text);
  return normalized(query)
    .split(" ")
    .every((part) => key.includes(part));
}
// A documented everyday name may be a second given name. Match it explicitly
// without treating every middle name as a first name.
const firstWord = (text: string) => normalized(text).split(" ")[0];
const givenNames = new Set(home.siglo.profiles.map((p) => firstWord(String(p.name))));
const knownAs = new Map<string, string>();
for (const profile of home.siglo.profiles) {
  if (profile.knownAs) {
    const key = normalized(profile.knownAs);
    givenNames.add(key);
    knownAs.set(profile.id, key);
  }
}
export function givenNameFilter(query: string) {
  const key = normalized(query)
    .split(" ")
    .filter((part) => part !== "villarino")
    .join(" ");
  return givenNames.has(key)
    ? (name: string, id = "") => firstWord(name) === key || knownAs.get(id) === key
    : () => true;
}

export function profilesFor(slug: CountrySlug, query = "") {
  const acceptsName = givenNameFilter(query);
  return home.siglo.profiles
    .filter(
      (p) =>
        p.id.split("-")[1] === slug &&
        acceptsName(String(p.name), p.id) &&
        matches(
          [p.name, p.degree, p.over, ...p.text, ...p.links.map((l) => l.label)].flat().join(" "),
          query,
        ),
    )
    .sort((a, b) => {
      const x = normalized(String(a.name)),
        y = normalized(String(b.name));
      return x < y ? -1 : x > y ? 1 : 0;
    });
}

// A mention in a biography isn't a match for the name on the profile.
const byCountry = COUNTRIES.flatMap(({ slug }) =>
  profilesFor(slug).map((profile) => ({ slug, profile })),
);
export function profilesByName(query: string) {
  if (!normalized(query)) return [];
  const acceptsName = givenNameFilter(query);
  return byCountry.filter(
    ({ profile }) =>
      acceptsName(String(profile.name), profile.id) &&
      matches([profile.name, profile.degree].join(" "), query),
  );
}
