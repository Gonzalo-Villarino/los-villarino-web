import "../statistics.css";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, Check, Globe2 } from "lucide-react";
import { Flag } from "@/components/archive/Atlas";
import { SurnameAnalysis } from "@/components/archive/SurnameAnalysis";
import { SurnamePlot } from "@/components/archive/SurnamePlot";
import { countryName, COUNTRIES, home } from "@/data";
import {
  forebears,
  frequency,
  otherVillarinos,
  surnameKeys,
  surnames,
  type Place,
} from "@/data/surnames";
import { useLang } from "@/lib/i18n";
import { byPlace, bySurname, ink, statsFilters, type StatsFilters } from "@/lib/statistics";

export const Route = createFileRoute("/estadisticas")({
  validateSearch: statsFilters,
  component: Statistics,
});

function CountryIcon({ place }: { place: Place }) {
  return place === "china" ? (
    <span className="text-xl" aria-hidden>
      🇨🇳
    </span>
  ) : (
    <Flag slug={place} />
  );
}

function Statistics() {
  const { en, ui, t } = useLang();
  const {
    surname = "villarino",
    country = "filipinas",
    metric,
    china: includeChina = false,
  } = Route.useSearch();
  const navigate = Route.useNavigate();
  const update = (delta: StatsFilters) =>
    void navigate({
      search: (prev) => ({ ...prev, ...delta }),
      resetScroll: false,
      replace: true,
    });
  const locale = ui("es-CL", "en-US");
  const fmt = new Intl.NumberFormat(locale).format;
  const rate = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const countryLabel = (p: Place) => (p === "china" ? "China" : t(countryName(p)));
  const title = surnames[surname].name;
  const wangShare = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(frequency.wang.china[0] / surnames.wang.people);
  const byRate = metric === "rate";
  const rows = byPlace(surname, byRate, includeChina);
  const comparison = bySurname(country);
  const selected = country === "world" ? undefined : frequency[surname][country];
  const extra = otherVillarinos.reduce((sum, row) => sum + row.count, 0);
  const worldLabel = ui("Todo el mundo", "Worldwide");
  return (
    <div className="wrap ui stats">
      <div className="eyebrow">
        {ui("Estadísticas · Forebears, 2014", "Statistics · Forebears, 2014")}
      </div>
      <h1 className="head2">
        {ui("¿Dónde es más común cada apellido?", "Where is each surname most common?")}
      </h1>
      <p className="stats-sub">
        {ui(
          "Elige un apellido para ver su distribución. Las tarjetas muestran el total mundial estimado y el puesto por frecuencia.",
          "Choose a surname to explore its distribution. Each card shows the estimated worldwide count and rank by frequency.",
        )}
      </p>
      <div
        className="surname-picks"
        role="group"
        aria-label={ui("Elegir apellido", "Choose a surname")}
      >
        {surnameKeys.map((key) => {
          const item = surnames[key];
          return (
            <button
              key={key}
              aria-pressed={key === surname}
              onClick={() => update({ surname: key })}
              style={{ color: ink[key] }}
            >
              <span>
                <i aria-hidden style={{ background: ink[key] }} />
                {item.name}
                {key === surname && <Check aria-hidden size={17} />}
              </span>
              <strong>{fmt(item.people)}</strong>
              <small>
                {ui("Puesto mundial", "World rank")} #{fmt(item.rank)}
              </small>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-6">
        <a className="plot-jump" href="#grafico">
          <ChartNoAxesCombined size={18} aria-hidden />
          {ui("Comparar otro apellido con Villarino", "Compare your surname with Villarino")} ↓
        </a>
        <a className="plot-jump" href="#analisis">
          {ui("Análisis geográfico", "Geographic analysis")} ↓
        </a>
        <a className="plot-jump" href="#datos">
          {ui("Descargar datos de 2014", "Download 2014 data")} ↓
        </a>
      </div>
      <div className="stats-grid">
        <section className="stat-panel" aria-labelledby="by-country">
          <div className="country-chart-heading">
            <h2 id="by-country">
              {title} {ui("por país", "by country")}
            </h2>
            <label className="china-option">
              <input
                type="checkbox"
                checked={includeChina}
                aria-controls="country-bars comparison-place"
                aria-describedby="china-note"
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  update({
                    china: checked ? true : undefined,
                    ...(!checked && country === "china" ? { country: undefined } : {}),
                  });
                }}
              />
              {ui("Incluir China", "Include China")}
            </label>
          </div>
          <p className="stat-note china-note" id="china-note">
            <strong>{ui("¿Por qué incluir China?", "Why include China?")}</strong>{" "}
            {ui(
              "El gráfico compara Villarino con Wang, el apellido más común del mundo en 2014. Según ",
              "The chart compares Villarino with Wang, the world’s most common surname in 2014. ",
            )}
            <a href={forebears("wang", en)} target="_blank" rel="noopener noreferrer">
              Forebears
            </a>
            {ui(
              `, el ${wangShare} de las personas de apellido Wang vivía en China.`,
              ` estimates that ${wangShare} of people with the surname Wang lived in China.`,
            )}
          </p>
          <p className="stat-note">
            {ui(
              "Elige una barra para comparar los cinco apellidos en ese país.",
              "Select a bar to compare all five surnames in that country.",
            )}
          </p>
          <div className="measure" role="group" aria-label={ui("Medida", "Measure")}>
            <button aria-pressed={!byRate} onClick={() => update({ metric: undefined })}>
              {ui("Personas", "People")}
            </button>
            <button aria-pressed={byRate} onClick={() => update({ metric: "rate" })}>
              {ui("Por millón de habitantes", "Per million residents")}
            </button>
          </div>
          <div className="place-bars" id="country-bars">
            {rows.map(({ place, value, count, oneIn, rank }) => (
              <button
                key={place}
                onClick={() => update({ country: place })}
                data-tip={
                  title +
                  " · " +
                  fmt(count) +
                  " · " +
                  ui("1 de cada ", "1 in ") +
                  fmt(oneIn) +
                  " · #" +
                  fmt(rank)
                }
                aria-pressed={country === place}
              >
                <span>
                  <CountryIcon place={place} />
                  {countryLabel(place)}
                </span>
                <span className="stat-track" aria-hidden>
                  <i
                    style={{
                      width: (100 * value) / rows[0]!.value + "%",
                      backgroundColor: ink[surname],
                    }}
                  />
                </span>
                <b>{byRate ? (value < 0.01 ? "<" + rate(0.01) : rate(value)) : fmt(value)}</b>
              </button>
            ))}
          </div>
          {byRate && (
            <p className="stat-note">
              {ui(
                "Tasa aproximada por millón a partir de la frecuencia local publicada por Forebears.",
                "Approximate rate per million based on the local frequency reported by Forebears.",
              )}
            </p>
          )}
        </section>
        <section className="stat-panel country-focus" aria-labelledby="compare-h">
          <h2 id="compare-h">{ui("Cinco apellidos", "Five surnames")}</h2>
          <div className="focus-picker">
            {country === "world" ? (
              <Globe2 size={21} aria-hidden />
            ) : (
              <CountryIcon place={country} />
            )}
            <select
              id="comparison-place"
              value={country}
              aria-label={ui("Lugar de comparación", "Location to compare")}
              onChange={(e) => update({ country: e.target.value as Place | "world" })}
            >
              <option value="world">{worldLabel}</option>
              {COUNTRIES.map(({ slug }) => (
                <option key={slug} value={slug}>
                  {countryLabel(slug)}
                </option>
              ))}
              {includeChina && <option value="china">China</option>}
            </select>
          </div>
          <div className="place-insight" aria-live="polite" aria-atomic="true">
            <span>
              {title} · {country === "world" ? worldLabel : countryLabel(country)}
            </span>
            <strong>{fmt(selected?.[0] ?? surnames[surname].people)}</strong>
            <p>
              {selected
                ? ui("1 de cada ", "1 in ") + fmt(selected[1]) + ui(" habitantes", " residents")
                : ui("personas en todo el mundo", "people worldwide")}
            </p>
          </div>
          <div className="chart-key">
            <span>{ui("Apellido y puesto", "Surname and rank")}</span>
            <span>{ui("Personas", "People")}</span>
          </div>
          {comparison.map(({ key, name, count, rank }) => (
            <button
              className="compare-row"
              data-tip={name + " · " + fmt(count) + " · " + ui("Puesto", "Rank") + " #" + fmt(rank)}
              key={key}
              aria-pressed={key === surname}
              onClick={() => update({ surname: key })}
            >
              <span>
                {name} <small>#{fmt(rank)}</small>
              </span>
              <b>{fmt(count)}</b>
              <span className="stat-track" aria-hidden>
                <i
                  style={{
                    width: (100 * count) / comparison[0]!.count + "%",
                    backgroundColor: ink[key],
                  }}
                />
              </span>
            </button>
          ))}
          <p className="stat-note">
            {ui(
              "El puesto se calcula entre todos los apellidos del lugar. La barra más larga indica el mayor total entre estos cinco.",
              "Ranks cover all surnames in the selected location. The longest bar marks the largest of these five counts.",
            )}
          </p>
          {country !== "world" && country !== "china" && (
            <Link className="plot-jump" to="/paises/$slug" params={{ slug: country }}>
              {ui("Ver archivo", "Explore archive")} · {countryLabel(country)}{" "}
              <ArrowRight size={16} aria-hidden />
            </Link>
          )}
        </section>
      </div>
      <SurnamePlot
        key={surname + country}
        surname={surname}
        initialPlace={country === "world" ? "filipinas" : country}
      />
      <section className="stat-panel stats-extra" id="lugares-villarino">
        <h2>{ui("Los 11.417 Villarino en 43 lugares", "11,417 Villarinos across 43 places")}</h2>
        <p>
          {ui(
            "Los diez países del archivo reunían a 11.166 personas con el apellido. Forebears registró otras ",
            "The ten archive countries accounted for 11,166 people with the surname. Forebears reported another ",
          )}
          {fmt(extra)}
          {ui(" en 33 lugares, entre ellos China.", " across 33 places, including China.")}
        </p>
        <details>
          <summary>{ui("Ver los 43 lugares", "Show all 43 places")}</summary>
          <ul>
            {[
              ...home.surname.bars.map(({ slug, n }) => ({ label: countryLabel(slug), count: n })),
              ...otherVillarinos.map((r) => ({ label: ui(r.es, r.en), count: r.count })),
            ].map(({ label, count }) => (
              <li key={label}>
                <span>{label}</span>
                <b>{fmt(count)}</b>
              </li>
            ))}
          </ul>
        </details>
      </section>
      <SurnameAnalysis />
      <section className="stats-method">
        <h2>{ui("Fuentes y método", "Sources and method")}</h2>
        <p>
          {ui(
            "Forebears estima cuántas personas llevaban cada apellido en 2014. Las cifras corresponden a la grafía indicada y pueden cambiar según la cobertura de cada país. Compartir apellido no demuestra parentesco.",
            "Forebears estimates how many people bore each surname in 2014. Counts refer to the spellings shown and depend on coverage in each country. Sharing a surname alone cannot establish kinship.",
          )}
        </p>
        <div className="refs">
          {surnameKeys.map((key) => (
            <a href={forebears(key, en)} key={key} target="_blank" rel="noopener noreferrer">
              {surnames[key].name} <ArrowUpRight size={14} aria-hidden />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
