import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Download, Search } from "lucide-react";
import { countryName } from "@/data";
import { surnameKeys, type Surname } from "@/data/surnames";
import { useLang } from "@/lib/i18n";
import { ink } from "@/lib/statistics";
import {
  comparisonCsv,
  compareName,
  comparisonInk,
  loadIndex,
  spellings,
  type Comparison,
} from "@/lib/surnameLookup";
import { InteractiveGgplot } from "./InteractiveGgplot";
import { Flag } from "./Atlas";

type Result = Comparison | "same" | "missing" | "loading" | "error" | null;

export function SurnameExplorer({
  children,
  onStudy,
}: {
  children: ReactNode;
  onStudy: (key: Surname) => void;
}) {
  const { ui } = useLang();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result>(null);
  const request = useRef(0);
  const fmt = new Intl.NumberFormat(ui("es-CL", "en-US")).format;
  const reset = () => {
    request.current++;
    setResult(null);
    setValue("");
  };
  const search = async (name: string) => {
    if (!name.trim()) return reset();
    const token = ++request.current;
    setValue(name);
    setResult("loading");
    try {
      const index = await loadIndex();
      if (token === request.current) setResult(compareName(index, name));
    } catch {
      if (token === request.current) setResult("error");
    }
  };
  const feedback = {
    loading: ui("Cargando las tablas…", "Loading tables…"),
    same: ui(
      "Villarino ya es la referencia. Elige otro apellido para comparar.",
      "Villarino is the reference. Choose a different surname to compare.",
    ),
    missing: ui(
      "Sin coincidencias en estas tres tablas. Algunos apellidos poco frecuentes se omiten. Prueba con un solo apellido en alfabeto latino o con otra grafía.",
      "No match in these three tables. Some rare surnames are omitted. Try one surname in Latin script or a different spelling.",
    ),
    error: ui(
      "No se pudieron cargar las tablas. Vuelve a intentarlo.",
      "Couldn’t load the tables. Please try again.",
    ),
  };
  const pair = typeof result === "object" ? result : null;
  const studyKey =
    pair && surnameKeys.find((k) => k !== "villarino" && k.toUpperCase() === pair.rows[0]!.key);
  return (
    <section className="stat-panel multi-plot" id="grafico" aria-labelledby="compare-heading">
      <div className="name-search">
        <div>
          <div className="eyebrow">
            {fmt(spellings)} {ui("grafías · 3 países", "spellings · 3 countries")}
          </div>
          <h2 id="compare-heading">
            {ui("Tu apellido frente a Villarino", "Your surname vs. Villarino")}
          </h2>
          <p className="stat-note" id="search-scope">
            {ui(
              "España (2025), Brasil (2022) y EE. UU. (2020). La búsqueda se realiza en este dispositivo.",
              "Spain (2025), Brazil (2022) and the U.S. (2020). Your search stays on this device.",
            )}
          </p>
        </div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            void search(value);
          }}
        >
          <label htmlFor="compare-name">{ui("Apellido", "Surname")}</label>
          <div className="lookup-input">
            <Search size={19} aria-hidden />
            <input
              type="search"
              id="compare-name"
              autoComplete="off"
              spellCheck={false}
              maxLength={65}
              aria-describedby="search-scope search-status"
              placeholder={ui("Ej. García", "e.g. García")}
              value={value}
              onChange={(e) => {
                const next = e.target.value;
                if (!next) return reset();
                request.current++;
                setValue(next);
                if (typeof result === "string") setResult(null);
              }}
            />
            <button type="submit" disabled={!value.trim()}>
              {ui("Comparar", "Compare")}
            </button>
          </div>
          <div className="lookup-examples">
            {ui("Prueba", "Try")}
            {["Muñoz", "Silva", "González"].map((name) => (
              <button key={name} type="button" onClick={() => void search(name)}>
                {name}
              </button>
            ))}
          </div>
        </form>
      </div>
      <div id="search-status" role="status" aria-live="polite">
        {typeof result === "string" && <p className="lookup-feedback">{feedback[result]}</p>}
        {pair && (
          <span className="sr-only">
            {ui("Comparación con ", "Comparison with ")}
            {pair.label}
          </span>
        )}
      </div>
      {pair ? (
        <>
          <div className="lookup-links">
            <button onClick={reset}>
              <ArrowLeft size={17} aria-hidden />
              {ui("Volver al gráfico de 2014", "Back to the 2014 chart")}
            </button>
            {studyKey && (
              <button
                onClick={() => {
                  onStudy(studyKey);
                  reset();
                }}
              >
                {ui(
                  "Comparar ambos en 11 países en 2014",
                  "Compare both across 11 countries in 2014",
                )}{" "}
                →
              </button>
            )}
          </div>
          <NationalChart pair={pair} />
        </>
      ) : (
        children
      )}
    </section>
  );
}

function NationalChart({ pair }: { pair: Comparison }) {
  const { ui, t } = useLang();
  const [log, setLog] = useState(true);
  const fmt = new Intl.NumberFormat(ui("es-CL", "en-US")).format;
  return (
    <div className="national-chart">
      <div className="plot-header">
        <div>
          <div className="eyebrow">
            {ui("Personas · Censos nacionales", "People · National censuses")}
          </div>
          <h3>
            <span style={{ color: ink.villarino }}>Villarino</span> vs.{" "}
            <span style={{ color: comparisonInk }}>{pair.label}</span>
          </h3>
        </div>
        <div role="group" className="measure" aria-label={ui("Escala vertical", "Vertical scale")}>
          <button aria-pressed={log} onClick={() => setLog(true)}>
            {ui("Logarítmica", "Logarithmic")}
          </button>
          <button aria-pressed={!log} onClick={() => setLog(false)}>
            {ui("Lineal", "Linear")}
          </button>
        </div>
      </div>
      <p className="stat-note">
        {ui(
          "Compara las dos barras de cada país. Los años y los criterios varían entre países.",
          "Compare the two bars within each country. Years and counting rules vary by country.",
        )}{" "}
        {log &&
          ui(
            "Cada salto vertical multiplica la cifra por diez.",
            "Each vertical step is a tenfold increase.",
          )}
      </p>
      <InteractiveGgplot comparison={pair} bars log={log} />
      <div className="overflow-x-auto">
        <table aria-label={ui("Personas por apellido y país", "People by surname and country")}>
          <thead>
            <tr>
              <th scope="col">{ui("País y año", "Country and year")}</th>
              <th scope="col" style={{ color: ink.villarino }}>
                Villarino
              </th>
              <th scope="col" style={{ color: comparisonInk }}>
                {pair.label}
              </th>
            </tr>
          </thead>
          <tbody>
            {pair.rows.map(({ source, reference, count, key }) => (
              <tr key={source.place}>
                <th scope="row">
                  <span>
                    <Flag slug={source.place} />
                    {t(countryName(source.place))}
                  </span>
                  <small>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.provider} · {source.year} ↗
                    </a>
                  </small>
                </th>
                <td>{fmt(reference)}</td>
                <td>
                  {count === null ? ui("Sin dato", "Not listed") : fmt(count)}
                  {count !== null && <small>{key}</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="stat-note">
        {ui(
          "La tabla muestra la grafía de cada fuente. Si falta una barra, se desconoce cuántas personas llevan ese apellido en el país.",
          "The table shows each source’s spelling. A missing bar means the count for that spelling is unknown.",
        )}
      </p>
      <a
        className="plot-jump"
        download="villarino-comparison-v1.csv"
        href={"data:text/csv;charset=utf-8," + encodeURIComponent(comparisonCsv(pair))}
      >
        <Download size={17} aria-hidden />
        {ui("Descargar comparación · CSV en inglés", "Download comparison · CSV")}
      </a>
      <details>
        <summary>{ui("Cómo se cuentan los apellidos", "How surnames are counted")}</summary>
        <p>
          {ui(
            "España cuenta el primer apellido al 1 de enero de 2025 y distingue Ñ de N. Brasil cuenta cada componente del apellido en cualquier posición. Ambas tablas publican grafías con al menos 20 personas.",
            "Spain counts first surnames on January 1, 2025 and distinguishes Ñ from N. Brazil counts each surname component in any position. Both tables cover spellings with at least 20 people.",
          )}
        </p>
        <p>
          {ui(
            "La tabla de EE. UU. incluye apellidos con al menos 100 apariciones en el censo. El ajuste de privacidad puede cambiar la cifra publicada. La búsqueda ignora las tildes y une las palabras en la tabla estadounidense. MUÑOZ y MUNOZ comparten una clave en Brasil y EE. UU.",
            "The U.S. table covers surnames recorded at least 100 times in the census. Privacy adjustments can change the published counts. Search drops vowel accents and joins words in the U.S. table. MUÑOZ and MUNOZ share a search key in Brazil and the U.S.",
          )}
        </p>
        <a
          className="plot-jump"
          href="https://github.com/Gonzalo-Villarino/los-villarino-web/blob/main/analysis/surname-search.md"
          target="_blank"
          rel="noreferrer"
        >
          {ui("Fuentes y método · en inglés", "Sources and methods")} ↗
        </a>
      </details>
    </div>
  );
}
