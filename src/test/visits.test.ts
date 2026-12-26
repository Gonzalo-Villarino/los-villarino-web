import { it, expect } from "vitest";
import { visitorMap } from "../lib/visits.server";
const host = "archive.example.org";
const here = "https://" + host;
const store = new Map<string, string>();
const config = {
  ARCHIVE_PUBLIC_HOST: host,
  READER_COUNTRIES: {
    get: async (k: string) => store.get(k) ?? null,
    put: async (k: string, v: string) => {
      store.set(k, v);
    },
    list: async () => ({ keys: Array.from(store.keys(), (name) => ({ name })) }),
  },
};
function visit(country: string, headers: Record<string, string> = {}, url = here) {
  return Object.assign(
    new Request(url + "/api/reader-countries", {
      method: "POST",
      headers: { origin: here, "sec-fetch-site": "same-origin", ...headers },
    }),
    { cf: { country } },
  );
}
it("marks only country presence, with no individual records or duplicates", async () => {
  store.clear();
  for (const country of ["PH", "DE", "PE", "PE", "XX", "T1", ""])
    await visitorMap(visit(country), config);
  expect([...store.entries()]).toEqual([
    ["country:PH", "1"],
    ["country:DE", "1"],
    ["country:PE", "1"],
  ]);
  const result = await visitorMap(new Request(here + "/api/reader-countries"), config);
  expect(await result.json()).toEqual({ active: true, codes: ["PH", "DE", "PE"] });
});
it("keeps previews, missing bindings, external requests and opt-outs out of the map", async () => {
  store.clear();
  for (const headers of [{ DNT: "1" }, { "Sec-GPC": "1" }, { origin: "https://other.example.org" }])
    await visitorMap(visit("DE", headers), config);
  await visitorMap(visit("DE", {}, "https://id-preview--archive.lovable.app"), config);
  await visitorMap(visit("DE"), {});
  expect(store.size).toBe(0);
});
