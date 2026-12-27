import { frequency, surnameKeys, surnames, type Place, type Surname } from "@/data/surnames";

export const places = Object.keys(frequency.villarino) as Place[];
export type StatsFilters = {
  surname?: Surname;
  country?: Place | "world" | undefined;
  china?: true | undefined;
  metric?: "rate" | undefined;
};
export function statsFilters(raw: Record<string, unknown>): StatsFilters {
  const out: StatsFilters = {};
  if (typeof raw["surname"] === "string" && Object.hasOwn(surnames, raw["surname"]))
    out.surname = raw["surname"] as Surname;
  if (raw["country"] === "world" || places.includes(raw["country"] as Place))
    out.country = raw["country"] as Place | "world";
  // Preserve existing deep links that explicitly selected China.
  if (raw["china"] === true || out.country === "china") out.china = true;
  if (raw["metric"] === "rate") out.metric = "rate";
  return out;
}

export function byPlace(key: Surname, perMillion: boolean, includeChina = false) {
  return places
    .filter((place) => includeChina || place !== "china")
    .map((place) => {
      const [count, oneIn, rank] = frequency[key][place];
      return { place, count, oneIn, rank, value: perMillion ? 1_000_000 / oneIn : count };
    })
    .sort((a, b) => b.value - a.value);
}
export function bySurname(place: Place | "world") {
  return surnameKeys
    .map((key) => {
      const { name, people, rank } = surnames[key];
      const row = place === "world" ? undefined : frequency[key][place];
      return { key, name, count: row?.[0] ?? people, rank: row?.[2] ?? rank };
    })
    .sort((a, b) => b.count - a.count);
}
export const placeCodes: Record<Place, string> = {
  filipinas: "PH",
  espana: "ES",
  argentina: "AR",
  mexico: "MX",
  eeuu: "US",
  brasil: "BR",
  uruguay: "UY",
  peru: "PE",
  cuba: "CU",
  chile: "CL",
  china: "CN",
};
export const ink: Record<Surname, string> = {
  villarino: "#007e83",
  pizarro: "#b85b00",
  garcia: "#be3c54",
  smith: "#694ac1",
  wang: "#1262c1",
};
