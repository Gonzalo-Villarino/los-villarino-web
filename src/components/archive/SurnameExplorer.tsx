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
  sources,
  coverageCount,
  method,
  provincialFile,
  provinces,
  sourceLink,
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
  const { ui, t } = useLang();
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
      "Esta grafía no aparece en las fuentes seleccionadas. La cobertura varía por país. Prueba con un solo apellido o con otra grafía.",
      "This spelling is missing from the selected sources. Coverage varies by country. Try a single surname or a different spelling.",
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
            {fmt(spellings)} {ui("grafías · 10 países", "spellings · 10 countries")}
          </div>
          <h2 id="compare-heading">
            {ui("Tu apellido frente a Villarino", "Your surname vs. Villarino")}
          </h2>
          <p className="stat-note" id="search-scope">
            {ui(
              "Hay datos censales de España, Brasil y EE. UU., subtotales de Argentina y estimaciones de 2014 para una selección de apellidos en Uruguay, México, Chile, Perú, Cuba y Filipinas.",
              "Search census data for Spain, Brazil and the U.S., provincial subtotals for Argentina and selected 2014 estimates for Uruguay, Mexico, Chile, Peru, Cuba and the Philippines.",
            )}
          </p>
          <details className="search-coverage">
            <summary>
              {ui("Ver países, años y cobertura", "See countries, years and coverage")}
            </summary>
            <p>
              {ui(
                "Cada cifra indica cuántas grafías se pueden buscar en ese país. Una misma grafía puede aparecer en varios países.",
                "Each number shows how many spellings are searchable for that country. The same spelling can appear in several countries.",
              )}
            </p>
            <ul>
              {sources.map((source) => (
                <li key={source.place}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    <Flag slug={source.place} />
                    {t(countryName(source.place))} · {source.year} ↗
                  </a>
                  <strong>{fmt(coverageCount(source))}</strong>
                </li>
              ))}
            </ul>
          </details>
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
                setResult(null);
              }}
            />
            <button type="submit" disabled={!value.trim()}>
              {ui("Comparar", "Compare")}
            </button>
          </div>
          <div className="lookup-examples">
            <span>{ui("Prueba", "Try")}</span>
            {["García", "Pizarro", "Muñoz", "Silva", "González"].map((name) => (
              <button key={name} type="button" onClick={() => void search(name)}>
                {name}
              </button>
            ))}
          </div>
          <p className="local-notice">
            {ui("La búsqueda se realiza en este dispositivo.", "Your search stays on this device.")}
          </p>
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
                {ui("Ver ambos en 2014 · 11 países", "See both in 2014 · 11 countries")} →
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
  const { ui, t, en } = useLang();
  const matches = pair.rows.filter((row) => row.count !== null).length;
  const [log, setLog] = useState(true);
  const fmt = new Intl.NumberFormat(ui("es-CL", "en-US")).format;
  return (
    <div className="national-chart">
      <div className="plot-header">
        <div>
          <div className="eyebrow">
            {ui(
              `Comparación en ${matches} de 10 países`,
              `Both names in ${matches} of 10 countries`,
            )}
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
          "Compara las barras dentro de cada país. Argentina muestra un subtotal y ≈ indica una estimación. Una barra ausente significa que falta el dato.",
          "Compare bars within each country. Argentina shows a subtotal and ≈ marks an estimate. A missing bar means the count is unavailable.",
        )}{" "}
        {log &&
          ui(
            "Cada salto vertical multiplica la cifra por diez.",
            "Each vertical step is a tenfold increase.",
          )}
      </p>
      <InteractiveGgplot comparison={pair} bars log={log} />
      <div className="overflow-x-auto">
        <table aria-label={ui("Cifras por apellido y país", "Counts by surname and country")}>
          <thead>
            <tr>
              <th scope="col">{ui("País y fuente", "Country and source")}</th>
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
                    {method(source, en)} · {source.year} ·{" "}
                    <a href={sourceLink(source, key)} target="_blank" rel="noreferrer">
                      {source.provider} ↗
                    </a>
                  </small>
                </th>
                <td>
                  {source.kind === "estimate" ? "≈ " : ""}
                  {fmt(reference)}
                </td>
                <td>
                  {count === null
                    ? ui("Sin dato", "No data")
                    : (source.kind === "estimate" ? "≈ " : "") + fmt(count)}
                  {count !== null && <small>{key}</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="stat-note">
        {ui(
          "La tabla muestra la grafía que se encontró en cada fuente. «Sin dato» puede deberse a la selección de apellidos, a otra grafía o a un umbral de publicación.",
          "The table shows the spelling matched in each source. A gap can reflect the selection of surnames, a different spelling or a publication threshold.",
        )}
      </p>
      <a
        className="plot-jump"
        download="villarino-comparison-v2.csv"
        href={"data:text/csv;charset=utf-8," + encodeURIComponent(comparisonCsv(pair))}
      >
        <Download size={17} aria-hidden />
        {ui("Descargar comparación · CSV en inglés", "Download comparison · CSV")}
      </a>
      <details className="argentina-detail">
        <summary>
          {ui(
            "Argentina · ¿De dónde salen los 1.398 registros de Villarino?",
            "Argentina · Where do the 1,398 Villarino records come from?",
          )}
        </summary>
        <p>
          {ui(
            "En los registros de RENAPER de diciembre de 2021, Villarino aparece en ocho provincias y en la ciudad de Buenos Aires. La tabla omite recuentos pequeños. Algunos otros apellidos tienen más de una fila en la ciudad de Buenos Aires. El buscador suma las filas publicadas de cada grafía.",
            "RENAPER reported Villarino in eight provinces and the city of Buenos Aires for December 2021. The file omits small counts. Some other surnames have multiple rows for the city of Buenos Aires. The search adds the published rows for each spelling.",
          )}
        </p>
        <dl>
          {Object.entries(provinces).map(([name, amount]) => (
            <div key={name}>
              <dt>{name === "Ciudad de Buenos Aires" ? ui(name, "City of Buenos Aires") : name}</dt>
              <dd>{fmt(amount)}</dd>
            </div>
          ))}
        </dl>
        <p>
          {ui(
            "El subtotal de 2021 y la estimación de 1.691 de Forebears para 2014 se calcularon de formas distintas. La diferencia no permite inferir un descenso.",
            "The 2021 subtotal and the 2014 Forebears estimate of 1,691 use different methods. The difference cannot establish a decline.",
          )}
        </p>
        <a className="plot-jump" href={provincialFile} target="_blank" rel="noreferrer">
          {ui(
            "Archivo provincial de RENAPER · copia del CSV",
            "RENAPER provincial file · archived CSV",
          )}{" "}
          ↗
        </a>
      </details>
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
        <p>
          {ui(
            "Para Uruguay, México, Chile, Perú, Cuba y Filipinas se eligieron 200 grafías frecuentes por país y se añadieron las que faltaban del estudio original de cinco apellidos. Las estimaciones de Forebears corresponden a 2014. Cada selección cubre entre 203 y 204 grafías.",
            "For Uruguay, Mexico, Chile, Peru, Cuba and the Philippines, the archive selected 200 common spellings per country and added any missing names from its original five-surname study. These 2014 Forebears estimates cover 203 to 204 spellings per country.",
          )}{" "}
          <a href="https://forebears.io/surnames/villarino" target="_blank" rel="noreferrer">
            Villarino · Forebears ↗
          </a>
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
