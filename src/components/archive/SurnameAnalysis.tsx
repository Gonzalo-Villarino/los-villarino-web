import { useState } from "react";
import { Download } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { analysis, full, sha256, surnameKeys, surnames, type Surname } from "@/data/surnames";

export function SurnameAnalysis() {
  const { ui } = useLang();
  const [extended, setExtended] = useState(true);
  const [pair, setPair] = useState<[Surname, Surname]>(["villarino", "pizarro"]);
  const { metrics, overlap } = extended ? analysis.extended : analysis.archive;
  const [left, right] = pair;
  const locale = ui("es-CL", "en-US");
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const scope = extended ? 11 : 10;
  return (
    <>
      <section className="stat-panel analysis" id="analisis">
        <div className="plot-header">
          <div>
            <div className="eyebrow">{ui("Análisis geográfico", "Geographic analysis")}</div>
            <h2>{ui("¿Qué cambia al incluir China?", "What changes when China is included?")}</h2>
          </div>
          <div
            className="measure"
            role="group"
            aria-label={ui("Países del análisis", "Analysis countries")}
          >
            <button aria-pressed={!extended} onClick={() => setExtended(false)}>
              {ui("10 países", "10 countries")}
            </button>
            <button aria-pressed={extended} onClick={() => setExtended(true)}>
              {ui("10 países + China", "10 countries + China")}
            </button>
          </div>
        </div>
        <p aria-live="polite">
          {ui("Estos países reúnen el ", "These countries account for ")}
          <b>{pct(metrics.wang.coverage)}</b>
          {ui(
            " del total mundial estimado de Wang y el ",
            " of the estimated global Wang total and ",
          )}
          <b>{pct(metrics.villarino.coverage)}</b>
          {ui(
            " del de Villarino. La selección de países afecta sobre todo a Wang.",
            " of the Villarino total. Country selection matters especially for Wang.",
          )}
        </p>
        <div className="analysis-grid">
          <div>
            <h3>{ui("Concentración por apellido", "Concentration by surname")}</h3>
            <p>
              {ui(
                "La cobertura indica qué porcentaje del total mundial aparece en estos países. Cuanto menor sea el número efectivo de países, más se concentra el apellido.",
                "Coverage is the share of the worldwide total in these countries. A lower effective number of countries means the surname is more concentrated.",
              )}
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">{ui("Apellido", "Surname")}</th>
                  <th scope="col">{ui("Cobertura", "Coverage")}</th>
                  <th scope="col">{ui("Países efectivos", "Effective countries")}</th>
                </tr>
              </thead>
              <tbody>
                {surnameKeys.map((k) => (
                  <tr key={k}>
                    <th scope="row">{surnames[k].name}</th>
                    <td>{pct(metrics[k].coverage)}</td>
                    <td>{number(metrics[k].effective)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              {ui(
                "En los 43 lugares con registros de Villarino, la concentración equivale a repartir el apellido por igual entre ",
                "Across all 43 places with Villarino estimates, the concentration is equivalent to an even split across ",
              )}
              <b>{number(full.effective)}</b>
              {ui(" lugares.", " places.")}
            </p>
          </div>
          <div>
            <h3>{ui("Similitud entre distribuciones", "Distribution overlap")}</h3>
            <p>
              {ui(
                "Elige una celda. El 100 % indica proporciones idénticas en los países elegidos. El 0 % indica que no comparten ningún país.",
                "Select a cell. At 100%, the country shares are identical. At 0%, the surnames have no countries in common.",
              )}
            </p>
            <table className="overlap">
              <thead>
                <tr>
                  <th scope="col">%</th>
                  {surnameKeys.map((k) => (
                    <th key={k} scope="col" title={surnames[k].name}>
                      {surnames[k].name.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {surnameKeys.map((a) => (
                  <tr key={a}>
                    <th scope="row">{surnames[a].name}</th>
                    {surnameKeys.map((b) => {
                      const v = overlap[a][b];
                      const percent = pct(v);
                      return (
                        <td key={b}>
                          <button
                            type="button"
                            onClick={() => setPair([a, b])}
                            aria-pressed={a === left && b === right}
                            aria-label={surnames[a].name + " / " + surnames[b].name + " " + percent}
                            style={{
                              backgroundColor:
                                "oklch(" + (96 - 61 * v) + "% " + (0.025 + 0.07 * v) + " 184)",
                              color: v >= 0.55 ? "white" : "var(--navy)",
                            }}
                          >
                            {v > 0 && v < 0.01 ? "<1" : Math.round(v * 100)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="pair" aria-live="polite">
              <b>
                {surnames[left].name} × {surnames[right].name} · {pct(overlap[left][right])}
              </b>
              <br />
              {ui("Similitud geográfica en ", "Geographic overlap across ")}
              {scope}
              {ui(
                " países. Este índice no mide parentesco.",
                " countries. This score cannot establish kinship.",
              )}
            </p>
          </div>
        </div>
        <details>
          <summary>{ui("Cómo se calculan los índices", "How the indices are calculated")}</summary>
          <p>
            {ui(
              "Para cada apellido, se divide la cifra de cada país por la suma de los países seleccionados. El número efectivo es el inverso de la suma de esas proporciones al cuadrado. Dos países al 50 % dan 2. Si el reparto es 90 % y 10 %, el resultado es 1,22.",
              "For each surname, divide each country count by the total across selected countries. The effective number is the reciprocal of the sum of squared shares. An even split across two countries gives 2. A 90% and 10% split gives 1.22.",
            )}
          </p>
          <p>
            {ui(
              "La similitud se obtiene sumando, para cada país, la menor de las dos proporciones. Estas comparaciones son descriptivas. Las tablas no proporcionan errores de muestreo para calcular intervalos de confianza.",
              "Overlap adds up the smaller of the two shares in each country. These are descriptive comparisons. The tables do not supply sampling errors for confidence intervals.",
            )}
          </p>
          <div className="refs">
            <a
              href="https://scikit.bio/docs/latest/generated/skbio.diversity.alpha.enspie.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              {ui("Inverso de Simpson", "Inverse Simpson index")} ↗
            </a>
            <a
              href="https://plantarum.ca/2021/12/02/sdm/"
              target="_blank"
              rel="noopener noreferrer"
            >
              {ui("Índice D de Schoener", "Schoener’s D")} ↗
            </a>
          </div>
        </details>
      </section>
      <section className="stat-panel data-files" id="datos">
        <div className="eyebrow">
          {ui("Datos y código · Versión 1", "Data and code · Version 1")}
        </div>
        <h2>{ui("Forebears 2014 · Datos fijos", "Forebears 2014 · Frozen snapshot")}</h2>
        <p>
          {ui(
            "Esta edición conserva las estimaciones de 2014 consultadas el 26 de diciembre de 2026. Los gráficos usan esta copia local. Los cambios futuros de Forebears no alteran estos resultados.",
            "This edition preserves the 2014 estimates retrieved on 26 December 2026. The charts use this local copy, so later changes at Forebears cannot alter these results.",
          )}
        </p>
        <div className="file-actions">
          <a href="/data/forebears-2014-v1.csv" download>
            <Download size={17} aria-hidden />
            {ui("Datos · CSV en inglés", "Data · CSV")}
          </a>
          <a href="/data/forebears-2014-v1-summary.csv" download>
            {ui("Concentración · CSV", "Concentration · CSV")}
          </a>
          <a href="/data/forebears-2014-v1-overlap.csv" download>
            {ui("Similitud · CSV", "Overlap · CSV")}
          </a>
          <a href="/data/forebears-2014-v1.zip" download>
            {ui("Datos, Python y R · ZIP", "Data, Python and R · ZIP")}
          </a>
        </div>
        <p>
          {ui(
            "El CSV contiene 87 filas. El ZIP incluye los datos, el análisis en Python y la figura de ggplot2 con su código en R.",
            "The CSV contains 87 rows. The ZIP includes the data, Python analysis, ggplot2 figure and R code.",
          )}{" "}
          <a
            href="https://github.com/Gonzalo-Villarino/los-villarino-web/tree/main/analysis"
            className="font-semibold text-teal"
            target="_blank"
            rel="noopener noreferrer"
          >
            {ui("Ver método en GitHub", "View methods on GitHub")} ↗
          </a>
        </p>
        <details>
          <summary>{ui("Verificar el CSV original", "Verify the original CSV")}</summary>
          <code className="break-all text-sm">SHA-256 · {sha256}</code>
        </details>
      </section>
    </>
  );
}
