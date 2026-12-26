import argentina from "./argentina.json";
import brasil from "./brasil.json";
import chile from "./chile.json";
import cuba from "./cuba.json";
import espana from "./espana.json";
import eeuu from "./eeuu.json";
import filipinas from "./filipinas.json";
import mexico from "./mexico.json";
import peru from "./peru.json";
import uruguay from "./uruguay.json";
import type { CountryData, CountrySlug } from "../types";

export const countryData = {
  argentina,
  brasil,
  chile,
  cuba,
  espana,
  eeuu,
  filipinas,
  mexico,
  peru,
  uruguay,
} as unknown as Record<CountrySlug, CountryData>;
