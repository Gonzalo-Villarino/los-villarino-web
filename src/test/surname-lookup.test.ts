import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import {
  compareName,
  comparisonCsv,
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

describe("National surname comparison v1", () => {
  it("uses the frozen sorted index with independent national reference counts", () => {
    expect(createHash("sha256").update(data).digest("hex")).toBe(
      "97f11ca478d2705179b8933d8beb0663980ba2b59a9ba9c8430028a2cab6c7c8",
    );
    expect(index.length - 2).toBe(spellings);
    expect(lookup("  gArCÍa ").rows.map((r) => [r.source.year, r.reference, r.count])).toEqual([
      [2025, 1681, 1446937],
      [2022, 169, 615356],
      [2020, 490, 1149510],
    ]);
    for (const pos of [1, spellings])
      expect(lookup(index[pos]!.split("\t")[0]!).rows.some((r) => r.count)).toBe(true);
  });
  it("distinguishes Spanish Ñ and handles normalized foreign spellings", () => {
    expect(lookup("Mun\u0303oz").rows.map((r) => [r.key, r.count])).toEqual([
      ["MUÑOZ", 284951],
      ["MUNOZ", 3552],
      ["MUNOZ", 156875],
    ]);
    expect(lookup("Munoz").rows[0]?.count).toBe(239);
    expect(lookup("O’Brien").rows.map((r) => r.count)).toEqual([573, 46, 115547]);
  });
  it("keeps a gap where a compound name is unavailable, including in the CSV", () => {
    const pair = lookup(" DE  LA CRUZ ");
    expect(pair.rows.map((r) => r.count)).toEqual([25765, null, 76225]);
    const csv = comparisonCsv(pair);
    expect(csv).toContain("DE LA CRUZ,,Not listed,IBGE");
    expect(csv).toContain("DELACRUZ,76225,Listed");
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
