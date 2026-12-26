import { afterEach, it, expect, vi } from "vitest";
import { visitorMap } from "../lib/visits.server";
import {
  archiveOrigin,
  canReport,
  countryService,
  launchCountries,
  readCodes,
} from "../lib/readerMap";
import worker from "../../workers/reader-countries";
import points from "../data/country-points.json";

afterEach(() => vi.unstubAllGlobals());

function database() {
  const flags = new Set(launchCountries as string[]);
  const insert = vi.fn(async (code: string) => {
    flags.add(code);
  });
  const COUNTRIES = {
    prepare: (query: string) => ({
      all: async () => {
        expect(query).toBe("SELECT code FROM countries ORDER BY code");
        return { results: [...flags].sort().map((code) => ({ code })) };
      },
      bind: (code: string) => ({
        run: () => {
          expect(query).toBe("INSERT OR IGNORE INTO countries (code) VALUES (?)");
          return insert(code);
        },
      }),
    }),
  };
  return { COUNTRIES, insert };
}

function visit(country: string, headers: Record<string, string> = {}, url = countryService) {
  return Object.assign(
    new Request(url, { method: "POST", headers: { origin: archiveOrigin, ...headers } }),
    { cf: { country } },
  );
}

it("returns a new dot on the first visit and keeps one country code after repeat visits", async () => {
  const db = database();
  const first = await worker.fetch(visit("PH"), db);
  expect(first.headers.get("Access-Control-Allow-Origin")).toEqual(archiveOrigin);
  expect(await readCodes(first)).toEqual(["CH", "CL", "PH", "US"]);
  for (const country of ["PH", "CL", "PE", "PE", "DE"]) await worker.fetch(visit(country), db);
  expect(db.insert.mock.calls).toEqual([["PH"], ["PE"], ["DE"]]);
  const list = await worker.fetch(
    Object.assign(new Request(countryService), { cf: { country: "FR" } }),
    db,
  );
  expect(await list.json()).toEqual({ active: true, codes: ["CH", "CL", "DE", "PE", "PH", "US"] });
});

it("accepts the zero-byte POST stream used by the production edge", async () => {
  const db = database();
  const request = visit("UY", { "Content-Length": "0" });
  Object.defineProperty(request, "body", {
    value: new ReadableStream({
      start(controller) {
        controller.close();
      },
    }),
  });
  const response = await worker.fetch(request, db);
  expect(await readCodes(response)).toEqual(["CH", "CL", "US", "UY"]);
  expect(db.insert.mock.calls).toEqual([["UY"]]);
});

it("ignores country inputs, opt-outs, unknown locations and requests from other sites", async () => {
  const db = database();
  for (const headers of [
    { DNT: "1" },
    { "Sec-GPC": "1" },
    { origin: "https://id-preview--archive.lovable.app" },
  ])
    await worker.fetch(visit("DE", headers), db);
  for (const country of ["XX", "ZZ", "T1", "EU", "", "invalid"])
    await worker.fetch(visit(country), db);
  const withBody = new Request(countryService, {
    method: "POST",
    headers: { origin: archiveOrigin },
    body: "PE",
  });
  const requests = [
    withBody,
    visit("DE", {}, countryService + "?country=PE"),
    visit("DE", {}, "https://example.org/countries"),
  ];
  for (const request of requests) expect((await worker.fetch(request, db)).ok).toBe(false);
  expect(db.insert).not.toHaveBeenCalled();
});

it("only sends automatic visits from the public site when allowed", () => {
  expect(canReport(archiveOrigin, {})).toBe(true);
  for (const origin of [
    "http://127.0.0.1:5178",
    "https://id-preview--archive.lovable.app",
    "https://other.example.org",
  ])
    expect(canReport(origin, {})).toBe(false);
  for (const privacy of [{ doNotTrack: "1" }, { globalPrivacyControl: true }, { webdriver: true }])
    expect(canReport(archiveOrigin, privacy)).toBe(false);
});

it("keeps the local endpoint read-only, validating and deduplicating the public list", async () => {
  const fetchList = vi
    .fn()
    .mockResolvedValue(
      Response.json({ active: true, codes: ["GB", "GB", null, "ZZ", "foo", "CL"] }),
    );
  vi.stubGlobal("fetch", fetchList);
  const url = archiveOrigin + "/api/reader-countries";
  expect((await visitorMap(new Request(url, { method: "POST" }))).status).toBe(405);
  const response = await visitorMap(new Request(url, { headers: { cookie: "ignored" } }));
  expect(await response.json()).toEqual({ active: true, codes: ["CH", "CL", "GB", "US"] });
  expect(fetchList.mock.calls).toEqual([[countryService, { signal: expect.anything() }]]);
});

it("falls back to verified countries when the service is unavailable", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unavailable")));
  const response = await visitorMap(new Request(archiveOrigin + "/api/reader-countries"));
  expect(await response.json()).toEqual({ active: false, codes: ["CH", "CL", "US"] });
});

it("has map positions for the ISO countries and territories plus Kosovo", () => {
  expect(Object.keys(points)).toHaveLength(250);
  for (const [code, [x, y]] of Object.entries(points)) {
    expect(code).toMatch(/^[A-Z]{2}$/);
    expect(x! >= 0 && x! <= 720 && y! >= 0 && y! <= 360).toBe(true);
  }
});
