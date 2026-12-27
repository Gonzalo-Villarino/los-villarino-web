import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import {
  compareName,
  comparisonCsv,
  coverageCount,
  provinces,
  sources,
  indexPath,
  loadIndex,
  parseIndex,
  spellings,
} from "@/lib/surnameLookup";

const data = gunzipSync(readFileSync("public" + indexPath)).toString("utf8");
const index = parseIndex(data);
const lookup = (name: string) => {
  const result = compareName(index, name);
  if (typeof result === "string") throw new Error(result);
  return result;
};

describe("Ten-country surname comparison v2", () => {
  it("preserves the original study and checks all ten reference counts", () => {
    const first = gunzipSync(readFileSync("public/data/surnames-v1.tsv.gz"));
    expect(createHash("sha256").update(data).digest("hex")).toBe(
      "fa88fe81282c865e9a2058fc42ca5ddbfec62117611eb2c8b9db1d28ae7b04f9",
    );
    expect(createHash("sha256").update(first).digest("hex")).toBe(
      "97f11ca478d2705179b8933d8beb0663980ba2b59a9ba9c8430028a2cab6c7c8",
    );
    expect(index.length - 2).toBe(spellings);
    expect(lookup("  gArCÍa ").rows.map((r) => [r.source.year, r.reference, r.count])).toEqual([
      [2025, 1681, 1446937],
      [2022, 169, 615356],
      [2020, 490, 1149510],
      [2021, 1398, 347660],
      [2014, 174, 40688],
      [2014, 1175, 3575796],
      [2014, 74, 70567],
      [2014, 134, 304143],
      [2014, 124, 305889],
      [2014, 5232, 441075],
    ]);
    for (const pos of [1, spellings])
      expect(lookup(index[pos]!.split("\t")[0]!).rows.some((r) => r.count)).toBe(true);
  });
  it("distinguishes Spanish Ñ and handles normalized foreign spellings", () => {
    expect(lookup("Mun\u0303oz").rows.map((r) => [r.key, r.count])).toEqual([
      ["MUÑOZ", 284951],
      ["MUNOZ", 3552],
      ["MUNOZ", 156875],
      ["MUÑOZ", 114671],
      ["MUÑOZ", 2635],
      ["MUÑOZ", 444544],
      ["MUÑOZ", 282968],
      ["MUÑOZ", 79975],
      ["MUÑOZ", 23270],
      ["MUÑOZ", null],
    ]);
    expect(lookup("Munoz").rows[0]?.count).toBe(239);
    expect(lookup("O’Brien").rows.map((r) => r.count)).toEqual([
      573,
      46,
      115547,
      213,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
    expect(lookup("Munoz").rows[3]?.count).toBe(49);
    expect(lookup("Müller").rows[3]?.count).toBe(10208);
    expect(lookup("Muller").rows[3]?.count).toBe(3983);
  });
  it("keeps a gap where a compound name is unavailable, including in the CSV", () => {
    const pair = lookup(" DE  LA CRUZ ");
    expect(pair.rows.map((r) => r.count)).toEqual([
      25765,
      null,
      76225,
      7900,
      null,
      423787,
      null,
      132367,
      13464,
      49551,
    ]);
    const csv = comparisonCsv(pair);
    expect(csv).toContain("DE LA CRUZ,,Not listed,IBGE");
    expect(csv).toContain("DELACRUZ,76225,Listed");
  });
  it("keeps the selection, published subtotals and empty cells distinct", () => {
    expect(spellings).toBe(444623);
    expect(sources.map(coverageCount)).toEqual([
      86512, 201601, 156621, 136770, 204, 204, 203, 203, 204, 204,
    ]);
    expect(Object.values(provinces)).toHaveLength(9);
    expect(Object.values(provinces).reduce((a, b) => a + b)).toBe(1398);
    const rows = lookup("Pizarro").rows;
    expect(rows.map((r) => r.count)).toEqual([
      11705, 1260, 7670, 17263, 288, 5231, 53997, 20284, 229, 4743,
    ]);
    expect(rows.map((r) => r.source.kind)).toEqual([
      "census",
      "census",
      "census",
      "subtotal",
      ...Array(6).fill("estimate"),
    ]);
    const csv = comparisonCsv(lookup("Muñoz")).trimEnd().split("\r\n");
    expect(csv).toHaveLength(11);
    expect(csv.every((row) => row.split(",").length === 15)).toBe(true);
    expect(csv[4]).toContain("Provincial subtotal,136770,https://github.com/");
    expect(csv[10]).toContain(
      "MUÑOZ,,Not listed,Forebears,https://forebears.io/philippines/surnames,https://forebears.io/surnames/villarino,Estimate,204,",
    );
    expect(comparisonCsv(lookup("Pizarro"))).toContain("https://forebears.io/surnames/pizarro");
  });
  it("handles missing, invalid and self comparisons", () => {
    expect(compareName(index, "ViLLarino")).toBe("same");
    for (const name of ["=GARCIA", "<b>Smith</b>", "AAAAAAZZZ", "", "王", "ALL OTHER NAMES"]) {
      expect(compareName(index, name)).toBe("missing");
    }
  });
  it("loads the same file once, keeps queries local and retries failed downloads", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("<html>"))
      .mockResolvedValueOnce(new Response(data));
    vi.stubGlobal("fetch", fetch);
    try {
      await expect(loadIndex()).rejects.toThrow();
      const [a, b] = await Promise.all([loadIndex(), loadIndex()]);
      expect(a).toBe(b);
      expect(fetch.mock.calls).toEqual([[indexPath], [indexPath]]);
      expect(compareName(a, "Santos")).toBeTypeOf("object");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
