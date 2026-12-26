export const sources = [
  {
    place: "espana",
    country: "Spain",
    year: 2025,
    provider: "INE",
    unit: "First surname",
    url: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177009&idp=1254735572981&menu=resultados",
  },
  {
    place: "brasil",
    country: "Brazil",
    year: 2022,
    provider: "IBGE",
    unit: "Surname token in any position",
    url: "https://censo2022.ibge.gov.br/nomes/",
  },
  {
    place: "eeuu",
    country: "United States",
    year: 2020,
    provider: "U.S. Census Bureau",
    unit: "Last name",
    url: "https://www.census.gov/topics/population/genealogy/data/2020_names.html",
  },
] as const;

export const indexPath = "/data/surnames-v1.tsv.gz";
export const spellings = 372032;
type Source = (typeof sources)[number];
export type Comparison = {
  label: string;
  rows: { source: Source; key: string; count: number | null; reference: number }[];
};

export function parseIndex(text: string) {
  const rows = text.split("\n");
  if (
    rows.length !== spellings + 2 ||
    rows[0] !== "surname\tes_2025\tbr_2022\tus_2020" ||
    rows.at(-1) !== ""
  ) {
    throw new Error("Unexpected surname index");
  }
  return rows;
}

let pending: Promise<string[]> | undefined;
export function loadIndex() {
  // All visitors request the same static file. The search string stays in memory.
  return (pending ??= fetch(indexPath)
    .then(async (response) => {
      if (!response.ok) throw new Error("Index unavailable");
      const bytes = new Uint8Array(await response.arrayBuffer());
      // A CDN may already have uncompressed the response.
      if (bytes[0] !== 0x1f || bytes[1] !== 0x8b)
        return parseIndex(new TextDecoder().decode(bytes));
      const body = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return parseIndex(await new Response(body).text());
    })
    .catch((err: unknown) => {
      pending = undefined;
      throw err;
    }));
}

function find(index: string[], key: string) {
  let start = 1,
    end = index.length - 2;
  while (start <= end) {
    const mid = (start + end) >>> 1;
    const row = index[mid]!;
    const name = row.slice(0, row.indexOf("\t"));
    if (name === key) return row.split("\t");
    if (name < key) start = mid + 1;
    else end = mid - 1;
  }
  return undefined;
}

export function normalizeName(input: string) {
  return input
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[’‘ʼ]/g, "'")
    .replace(/[‐‑–]/g, "-")
    .normalize("NFC")
    .toUpperCase();
}

function keysFor(input: string) {
  // Spain distinguishes Ñ and Ç. The Americas tables use unaccented A–Z.
  const es = input
    .normalize("NFD")
    .replace(/N\u0303/g, "Ñ")
    .replace(/C\u0327/g, "Ç")
    .replace(/\p{M}/gu, "");
  const latin = es.replace(/Ñ/g, "N").replace(/Ç/g, "C");
  return [es, latin.replace(/['·]/g, ""), latin.replace(/[ '·-]/g, "")];
}

export function compareName(index: string[], input: string): Comparison | "same" | "missing" {
  const name = normalizeName(input);
  const keys = keysFor(name);
  if (!/^[A-ZÑÇ][A-ZÑÇ '·-]*$/.test(keys[0]!) || !/^\p{L}[\p{L} '·-]*$/u.test(name))
    return "missing";
  if (keys[0] === "VILLARINO") return "same";
  const base = find(index, "VILLARINO");
  if (!base) throw new Error("Missing reference");
  const rows = sources.map((source, i) => {
    const key = keys[i]!;
    const cell = find(index, key)?.[i + 1];
    return { source, key, count: cell ? Number(cell) : null, reference: Number(base[i + 1]) };
  });
  if (rows.every((row) => row.count === null)) return "missing";
  const label = name.toLowerCase().replace(/(^|[ '-])\p{L}/gu, (s) => s.toUpperCase());
  return { label, rows };
}

export function comparisonCsv(pair: Comparison) {
  const records = pair.rows.map(({ source, key, count, reference }) =>
    [
      source.country,
      source.year,
      source.unit,
      "VILLARINO",
      reference,
      pair.label,
      key,
      count,
      count === null ? "Not listed" : "Listed",
      source.provider,
      source.url,
    ].join(","),
  );
  return [
    "country,year,measure,reference,reference_count,comparison,lookup_key,comparison_count,status,provider,source_url",
    ...records,
    "",
  ].join("\r\n");
}
export const comparisonInk = "#7147b8";
