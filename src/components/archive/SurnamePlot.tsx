import { useState } from "react";
import { SurnameExplorer } from "./SurnameExplorer";
import { InteractiveGgplot } from "./InteractiveGgplot";
import { Check } from "lucide-react";
import { countryName } from "@/data";
import { frequency, surnameKeys, surnames, type Place, type Surname } from "@/data/surnames";
import { ink, placeCodes, places } from "@/lib/statistics";
import { useLang } from "@/lib/i18n";

export function SurnamePlot({ surname, initialPlace }: { surname: Surname; initialPlace: Place }) {
  const { ui, t } = useLang();
  const [active, setActive] = useState<Surname[]>(() =>
    Array.from(new Set<Surname>(["villarino", "pizarro", "garcia", surname])),
  );
  const [place, setPlace] = useState(initialPlace);
  const [log, setLog] = useState(true);
  const fmt = new Intl.NumberFormat(ui("es-CL", "en-US")).format;
  const label = (p: Place) => (p === "china" ? "China" : t(countryName(p)));
  const [bars, setBars] = useState(false);
  const toggle = (key: Surname) => {
    if (active.includes(key)) {
      if (active.length > 1) setActive(active.filter((k) => k !== key));
    } else setActive(surnameKeys.filter((k) => active.includes(k) || k === key));
  };
  return (
    <SurnameExplorer onStudy={(k) => setActive(["villarino", k])}>
      <div className="plot-header">
        <div>
          <div className="eyebrow">{ui("ggplot2 + Plotly · 2014", "ggplot2 + Plotly · 2014")}</div>
          <h2 id="lines-heading">{ui("Un color por apellido", "One color per surname")}</h2>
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
          "Activa los apellidos y pasa el cursor sobre un punto o una barra. En el celular, toca el gráfico o elige un país. Cada columna corresponde a un país en 2014.",
          "Toggle surnames and hover over a point or bar. On a phone, tap the chart or select a country. Each column represents one country in 2014.",
        )}
      </p>
      <div
        className="series-switches"
        role="group"
        aria-label={ui("Líneas visibles", "Visible lines")}
      >
        {surnameKeys.map((k) => (
          <button
            key={k}
            onClick={() => toggle(k)}
            aria-pressed={active.includes(k)}
            aria-disabled={active.length === 1 && active.includes(k)}
            style={{ color: ink[k] }}
          >
            <i>{active.includes(k) && <Check size={13} strokeWidth={3.2} aria-hidden />}</i>
            {surnames[k].name}
          </button>
        ))}
      </div>
      <div className="plot-header">
        <div role="group" className="measure" aria-label={ui("Tipo de gráfico", "Chart type")}>
          <button aria-pressed={!bars} onClick={() => setBars(false)}>
            {ui("Líneas y áreas", "Lines and areas")}
          </button>
          <button aria-pressed={bars} onClick={() => setBars(true)}>
            {ui("Barras", "Bars")}
          </button>
        </div>
        <select
          className="plot-country"
          value={place}
          onChange={(e) => setPlace(e.target.value as Place)}
          aria-label={ui("País del gráfico", "Chart country")}
        >
          {places.map((p) => (
            <option value={p} key={p}>
              {label(p)} ({placeCodes[p]})
            </option>
          ))}
        </select>
      </div>
      <div className="chart-readout" aria-live="polite" aria-atomic="true">
        <b>{label(place)}</b>
        {active.map((k) => (
          <span key={k}>
            <i style={{ backgroundColor: ink[k] }} />
            {surnames[k].name} <b>{fmt(frequency[k][place][0])}</b>
          </span>
        ))}
      </div>
      <InteractiveGgplot active={active} log={log} bars={bars} select={setPlace} />
      <a className="plot-jump" href="/data/forebears-2014-v1.svg" download>
        {ui("Descargar figura de ggplot2 · SVG en inglés", "Download ggplot2 figure · SVG")} ↓
      </a>
      <p className="stat-note">
        {log
          ? ui(
              "Cada salto vertical multiplica por diez. Así se distinguen los apellidos menos frecuentes.",
              "Each vertical step is a tenfold increase, making less common surnames easier to see.",
            )
          : ui(
              "La escala lineal empieza en cero. Los valores pequeños pueden quedar muy cerca del eje.",
              "The linear scale starts at zero. Small values may sit close to the baseline.",
            )}{" "}
        {ui(
          "Las líneas unen países para facilitar la lectura. El área sombreada no indica incertidumbre. k = mil, M = millón.",
          "Lines connect countries as a visual guide. Shading does not indicate uncertainty. k = thousand, M = million.",
        )}
      </p>
      <details>
        <summary>{ui("Ver cifras en una tabla", "Show data table")}</summary>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th scope="col">{ui("País", "Country")}</th>
                {active.map((k) => (
                  <th scope="col" key={k}>
                    {surnames[k].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {places.map((p) => (
                <tr key={p}>
                  <th scope="row">
                    {label(p)} ({placeCodes[p]})
                  </th>
                  {active.map((k) => (
                    <td key={k}>{fmt(frequency[k][p][0])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </SurnameExplorer>
  );
}
