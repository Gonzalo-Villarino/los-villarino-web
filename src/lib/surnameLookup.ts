import coverage from "@/data/surname-coverage-v2.json";

export const spellings = coverage.spellings;
export const provinces = coverage.argentina;
export const provincialFile =
  "https://github.com/bmauriciob/dataBase/blob/330ac62bbbf148936e27c568198af89df6c625b5/apellidos_cantidad_personas_provincia.csv";
const estimate = {
  kind: "estimate",
  year: 2014,
  provider: "Forebears",
  unit: "Estimated surname bearers (selected spellings)",
} as const;

export const sources = [
  {
    place: "espana",
    kind: "census",
    column: "es_2025",
    country: "Spain",
    year: 2025,
    provider: "INE",
    unit: "First surname",
    url: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177009&idp=1254735572981&menu=resultados",
  },
  {
    place: "brasil",
    kind: "census",
    column: "br_2022",
    country: "Brazil",
    year: 2022,
    provider: "IBGE",
    unit: "Surname token in any position",
    url: "https://censo2022.ibge.gov.br/nomes/",
  },
  {
    place: "eeuu",
    kind: "census",
    column: "us_2020",
    country: "United States",
    year: 2020,
    provider: "U.S. Census Bureau",
    unit: "Last name",
    url: "https://www.census.gov/topics/population/genealogy/data/2020_names.html",
  },
  {
    place: "argentina",
    country: "Argentina",
    column: "ar_2021",
    kind: "subtotal",
    year: 2021,
    provider: "RENAPER",
    unit: "Subtotal of published provincial rows",
    url: "https://www.datos.gob.ar/dataset/renaper-distribucion-apellidos-argentina/archivo/renaper_2.3",
  },
  {
    ...estimate,
    place: "uruguay",
    country: "Uruguay",
    column: "uy_2014",
    url: "https://forebears.io/uruguay/surnames",
  },
  {
    ...estimate,
    place: "mexico",
    country: "Mexico",
    column: "mx_2014",
    url: "https://forebears.io/mexico/surnames",
  },
  {
    ...estimate,
    place: "chile",
    country: "Chile",
    column: "cl_2014",
    url: "https://forebears.io/chile/surnames",
  },
  {
    ...estimate,
    place: "peru",
    country: "Peru",
    column: "pe_2014",
    url: "https://forebears.io/peru/surnames",
  },
  {
    ...estimate,
    place: "cuba",
    country: "Cuba",
    column: "cu_2014",
    url: "https://forebears.io/cuba/surnames",
  },
  {
    ...estimate,
    place: "filipinas",
    country: "Philippines",
    column: "ph_2014",
    url: "https://forebears.io/philippines/surnames",
  },
] as const;

export const indexPath = "/data/surnames-v2.tsv.gz";
type Source = (typeof sources)[number];
export const coverageCount = (source: Source) => coverage.columns[source.column];
export function method(source: Source, en: boolean) {
  if (source.kind === "estimate") return en ? "Estimate" : "Estimación";
  if (source.kind === "subtotal") return en ? "Provincial subtotal" : "Subtotal provincial";
  return en ? "Census" : "Censo";
}

export function sourceLink(source: Source, key: string) {
  if (
    source.kind === "estimate" &&
    ["VILLARINO", "GARCIA", "SMITH", "WANG", "PIZARRO"].includes(key)
  )
    return "https://forebears.io/surnames/" + key.toLowerCase();
  return source.url;
}

export type Comparison = {
  label: string;
  rows: { source: Source; key: string; count: number | null; reference: number }[];
};

export function parseIndex(text: string) {
  const rows = text.split("\n");
  if (
    rows.length !== spellings + 2 ||
    rows[0] !== ["surname", ...sources.map((s) => s.column)].join("\t") ||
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
  // Spain distinguishes Ñ and Ç. Brazil and the US use unaccented A–Z.
  const es = input
    .normalize("NFD")
    .replace(/N\u0303/g, "Ñ")
    .replace(/C\u0327/g, "Ç")
    .replace(/\p{M}/gu, "");
  const latin = es.replace(/Ñ/g, "N").replace(/Ç/g, "C");
  return { es, br: latin.replace(/['·]/g, ""), us: latin.replace(/[ '·-]/g, "") };
}

export function compareName(index: string[], input: string): Comparison | "same" | "missing" {
  const name = normalizeName(input);
  const { es, br, us } = keysFor(name);
  if (!/^[A-ZÑÇ][A-ZÑÇ '·-]*$/.test(es) || !/^\p{L}[\p{L} '·-]*$/u.test(name)) return "missing";
  if (es === "VILLARINO") return "same";
  const base = find(index, "VILLARINO");
  if (!base || sources.some((_, i) => !(Number(base[i + 1]) > 0)))
    throw new Error("Missing reference");
  // Preserve an exact RENAPER spelling such as MÜLLER before trying MULLER.
  const exact = name !== es ? find(index, name) : undefined;
  const rows = sources.map((source, i) => {
    const key =
      source.place === "brasil"
        ? br
        : source.place === "eeuu"
          ? us
          : source.place === "argentina" && exact?.[i + 1]
            ? name
            : es;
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
      sourceLink(source, key),
      sourceLink(source, "VILLARINO"),
      method(source, true),
      coverageCount(source),
      source.kind === "subtotal" ? provincialFile : "",
    ].join(","),
  );
  return [
    "country,year,measure,reference,reference_count,comparison,lookup_key,comparison_count,status,provider,source_url,reference_url,method,indexed_spellings,archived_file",
    ...records,
    "",
  ].join("\r\n");
}
export const comparisonInk = "#7147b8";
