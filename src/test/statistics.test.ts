import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  analysis,
  frequency,
  full,
  otherVillarinos,
  sha256,
  surnameKeys,
  surnames,
} from "@/data/surnames";
import { byPlace, bySurname, places, statsFilters } from "@/lib/statistics";
import { home, countryName } from "@/data";
import { pick } from "@/lib/i18n";
import charts from "@/data/ggplot-2014-v1.json";

describe("Frozen Forebears snapshot", () => {
  it("matches the checksum, published totals and all 43 Villarino locations", () => {
    const input = readFileSync("public/data/forebears-2014-v1.csv");
    expect(createHash("sha256").update(input).digest("hex")).toBe(sha256);
    const rows = input.toString("utf8").trim().split("\n").slice(1);
    expect(rows.length).toBe(87);
    expect(rows.filter((r) => r.startsWith("2014,Villarino,"))).toHaveLength(43);
    expect(new Set(rows.map((r) => r.split(",")[5])).size).toBe(43);
    expect(otherVillarinos).toHaveLength(33);
    for (const { slug, n } of home.surname.bars) expect(frequency.villarino[slug][0]).toBe(n);
    expect(
      [...home.surname.bars.map((r) => r.n), ...otherVillarinos.map((r) => r.count)].reduce(
        (a, b) => a + b,
      ),
    ).toBe(11417);
    expect(full.effective).toBeCloseTo(3.6860387755, 8);
  });
  it("keeps both ggplotly exports in country order and equal to all 55 country estimates", () => {
    expect(charts.places).toEqual(
      places.map((p) => (p === "china" ? "China" : pick(countryName(p), "en"))),
    );
    for (const data of [charts.lines, charts.bars]) {
      expect(data).toHaveLength(5);
      for (const key of surnameKeys) {
        const trace = data.find((t) => t.name === surnames[key].name);
        expect(trace?.x).toEqual(places.map((_, i) => i + 1));
        expect(trace?.y).toEqual(places.map((p) => frequency[key][p][0]));
      }
    }
  });
  it("checks both analysis panels independently against absolute probability differences", () => {
    for (const panel of [analysis.archive, analysis.extended]) {
      const subset = places.slice(0, panel === analysis.archive ? 10 : 11);
      for (const a of surnameKeys) {
        const counts = subset.map((p) => frequency[a][p][0]);
        const n = counts.reduce((x, y) => x + y);
        const fractions = counts.map((x) => x / n);
        expect(panel.metrics[a].coverage).toBeCloseTo(n / surnames[a].people, 12);
        expect(panel.metrics[a].effective).toBeCloseTo(
          1 / fractions.reduce((s, x) => s + x * x, 0),
          12,
        );
        for (const b of surnameKeys) {
          const denom = subset.reduce((s, p) => s + frequency[b][p][0], 0);
          const tv =
            subset.reduce(
              (s, p, i) => s + Math.abs(fractions[i]! - frequency[b][p][0] / denom),
              0,
            ) / 2;
          expect(panel.overlap[a][b]).toBeCloseTo(1 - tv, 12);
        }
      }
    }
  });
  it("defaults to the ten archive countries and rescales for optional China", () => {
    for (const key of surnameKeys) {
      for (const byRate of [false, true]) {
        const archive = byPlace(key, byRate);
        const expanded = byPlace(key, byRate, true);
        expect(archive).toHaveLength(10);
        expect(expanded).toHaveLength(11);
        expect(expanded.filter((r) => r.place !== "china")).toEqual(archive);
      }
    }
    expect(byPlace("wang", false, true)[0]?.place).toBe("china");
    expect(byPlace("wang", false)[0]?.place).not.toBe("china");
    expect(statsFilters({ china: true, metric: "rate", country: "peru" })).toEqual({
      china: true,
      metric: "rate",
      country: "peru",
    });
    expect(statsFilters({ country: "china" })).toEqual({ country: "china", china: true });
    expect(statsFilters({ china: false })).toEqual({});
    expect(statsFilters({ china: "bad" })).toEqual({});
  });
  it("sorts by distinct measures and validates shareable filters", () => {
    expect(byPlace("villarino", false)[6]?.place).toBe("uruguay");
    expect(byPlace("villarino", true)[1]?.place).toBe("uruguay");
    expect(bySurname("world")[0]?.name).toBe("Wang");
    expect(bySurname("eeuu")[0]?.name).toBe("Smith");
    expect(statsFilters({ country: "nowhere", surname: "constructor", metric: "bad" })).toEqual({});
  });
});
