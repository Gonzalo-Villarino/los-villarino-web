import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useLang } from "@/lib/i18n";
import { markers } from "@/data/markers";
import { MarkerPanel } from "@/components/archive/MarkerMap";
import scienceJson from "@/data/science.json";
import type { ScienceData } from "@/data/types";
import { Rich, type Override } from "@/components/archive/Rich";
const science = scienceJson as unknown as ScienceData;
export const Route = createFileRoute("/ciencia")({ component: Science });
function Lookup() {
  const { ui } = useLang();
  const [rows, load] = useState<string[][]>([]),
    [query, set] = useState("M183"),
    [failed, fail] = useState(false);
  useEffect(() => {
    fetch("/data/PhyloTree_Y_SNP.csv")
      .then((r) => r.text())
      .then((data) => {
        const a = data
          .trim()
          .split(/\r?\n/)
          .slice(1)
          .map((l) => l.split(","));
        if (a.length !== 759 || a.some((x) => x.length !== 8)) throw Error("CSV");
        load(a);
      })
      .catch(() => fail(true));
  }, []);
  const key = query.trim().toLowerCase();
  const names = (r: string[]) =>
    [r[0], ...r[1]!.split(";"), r[2]]
      .map((x) => (x ?? "").trim().toLowerCase())
      .filter((x) => x && x !== "-");
  const hit =
    rows.find((r) => r[0]!.toLowerCase() === key) ?? rows.find((r) => names(r).includes(key));
  const near =
    key && !hit ? rows.filter((r) => names(r).some((x) => x.startsWith(key))).slice(0, 5) : [];
  return (
    <div className="lookup ui">
      <label htmlFor="marker">
        {ui("Buscar por marcador, alias o rsID", "Look up a marker, alias or rsID")}
      </label>
      <input type="search" id="marker" value={query} onChange={(e) => set(e.target.value)} />
      <div className="quick">
        {["M145", "M96", "M215", "M183"].map((x) => (
          <button key={x} aria-pressed={query === x} onClick={() => set(x)}>
            {x}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {failed ? (
          ui("Consulta el CSV descargable.", "Please use the downloadable CSV.")
        ) : !rows.length ? (
          "…"
        ) : hit ? (
          <div className="result">
            <b>{hit[0]}</b> · {hit[2]} · {hit[5]} · {ui("Clado", "Clade")} {hit[6]}
            <br />
            GRCh37 {hit[3]} · GRCh38 {hit[4]} {hit[1] && <div>Alias · {hit[1]}</div>}
            {hit[7] && <div>{hit[7]}</div>}
          </div>
        ) : near.length ? (
          <div className="quick">
            {near.map((r) => (
              <button onClick={() => set(r[0]!)} key={r[0]}>
                {r[0]}
              </button>
            ))}
          </div>
        ) : key ? (
          ui("Sin coincidencias en la tabla.", "No matches in this table.")
        ) : null}
      </div>
    </div>
  );
}
function Science() {
  const { ui } = useLang();
  const [years, setYears] = useState(30),
    [step, setStep] = useState(0);
  const count = Math.round(1000 / years);
  const override: Override = (el, render) => {
    if (el.c === "lookref") return <Lookup />;
    if (el.c === "phylo steps")
      return (
        <div
          className="quick ui marker-choices"
          role="group"
          aria-label={ui(
            "Marcadores moleculares del cromosoma Y",
            "Y-chromosome molecular markers",
          )}
        >
          {markers.map(({ name: x, age }, i) => (
            <button
              key={x}
              aria-controls="marker-panel"
              aria-pressed={step === i}
              onClick={() => setStep(i)}
            >
              {x}
              <span>{ui(age[0], age[1])}</span>
            </button>
          ))}
        </div>
      );
    if (el.c === "branchinfo")
      return (
        <MarkerPanel step={step}>
          {el.k
            ?.filter((n) => typeof n === "object" && !Array.isArray(n) && n.id === "step" + step)
            .map(render)}
        </MarkerPanel>
      );
    if (el.id === "interval")
      return (
        <input
          id="interval"
          aria-label={ui("Años por generación", "Years per generation")}
          type="range"
          min="20"
          max="40"
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
        />
      );
    if (el.id === "ageval") return <strong> {years}</strong>;
    if (el.id === "genval")
      return (
        <output htmlFor="interval">
          {1000 % years ? "≈ " : ""}
          {count}{" "}
        </output>
      );
    if (el.id === "beads")
      return (
        <div className="generation-dots" aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      );
    return undefined;
  };
  return (
    <div className="wrap chapter science">
      <div className="eyebrow">{ui("Una línea paterna · n = 1", "One paternal line · n = 1")}</div>
      <h1 className="head2">{ui("Ciencia", "Science")}</h1>
      <nav className="subnav">
        <a href="#adn">{ui("ADN", "DNA")}</a>
        <a href="#por-que-y">{ui("ADN y genealogía", "DNA and genealogy")}</a>
        <a href="#milenio">{ui("Experimento mental", "Thought experiment")}</a>
        <a href="#marcadores">{ui("Marcadores moleculares", "Molecular markers")}</a>
        <a href="#ciencia">{ui("Métodos", "Methods")}</a>
        <a href="#csv">CSV</a>
      </nav>
      <div className="arch">
        <Rich nodes={science.blocks} override={override} />
      </div>
    </div>
  );
}
