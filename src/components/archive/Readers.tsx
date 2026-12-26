import { useState, useEffect } from "react";
import points from "@/data/country-points.json";
import { useLang } from "@/lib/i18n";

const endpoint = "/api/reader-countries";
const examples = ["PH", "PE", "DE"];
type Code = keyof typeof points;
const valid = (c: unknown): c is Code => typeof c === "string" && Object.hasOwn(points, c);

// The preview never writes. No client identifier, user input or network address goes into the body.
let snapshot: Promise<{ active: boolean; codes: Code[] }> | undefined;
function readerCountries() {
  return (snapshot ??= fetch(endpoint, {
    credentials: "omit",
    mode: "same-origin",
    referrerPolicy: "no-referrer",
  })
    .then((r) => r.json())
    .then((x: { active: boolean; codes: unknown[] }) => ({
      active: x.active === true,
      codes: x.codes.filter(valid),
    }))
    .catch(() => ({ active: false, codes: [] })));
}
export function ReaderSignal() {
  useEffect(() => {
    if (
      navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
    )
      return;
    const send = () =>
      void readerCountries()
        .then(async ({ active }) => {
          if (active)
            await fetch(endpoint, {
              method: "POST",
              credentials: "omit",
              mode: "same-origin",
              referrerPolicy: "origin",
            });
        })
        .catch(() => {});
    if (document.visibilityState === "visible") {
      send();
      return;
    }
    function visible() {
      if (document.visibilityState === "visible") {
        send();
        document.removeEventListener("visibilitychange", visible);
      }
    }
    document.addEventListener("visibilitychange", visible);
    return () => document.removeEventListener("visibilitychange", visible);
  }, []);
  return null;
}

export function Readers() {
  const { ui, lang } = useLang();
  const [data, set] = useState<{ active: boolean; codes: Code[] } | null>(null);
  const [sample, show] = useState(false);
  useEffect(() => {
    let alive = true;
    void readerCountries().then((response) => {
      if (alive) set(response);
    });
    return () => {
      alive = false;
    };
  }, []);
  const demo = !!data && !data.active && sample;
  const codes = demo ? examples.filter(valid) : (data?.codes ?? []);
  const names = new Intl.DisplayNames([lang], { type: "region" });
  return (
    <section className="wrap readers" id="visitas">
      <div>
        <div className="eyebrow">{ui("Lectores", "Readers")}</div>
        <h2 className="head2">
          {ui("¿Desde dónde se lee el archivo?", "Where are people reading from?")}
        </h2>
        <p className="ui" role="status">
          {!data
            ? "…"
            : demo
              ? ui("Ejemplo · Estos puntos son de prueba.", "Example · These are test dots.")
              : !data.active
                ? ui(
                    "Vista previa sin registro de visitas.",
                    "Preview only. Visits are not recorded.",
                  )
                : codes.length
                  ? ui(
                      "Un punto por país o territorio de conexión.",
                      "One dot per country or territory of connection.",
                    )
                  : ui("Todavía no hay puntos registrados.", "No dots recorded yet.")}
        </p>
        {data && !data.active && (
          <button className="src-link" aria-pressed={sample} onClick={() => show(!sample)}>
            {sample ? ui("Ocultar ejemplo", "Hide example") : ui("Ver ejemplo", "Show example")}
          </button>
        )}
        <p className="ui reader-countries">
          {codes
            .map((c) => names.of(c))
            .sort((a, b) => a!.localeCompare(b!, lang))
            .join(" · ")}
        </p>
        <details className="ui">
          <summary>{ui("Acerca del mapa", "About the map")}</summary>
          <p>
            {ui(
              "Cuando está activo, el mapa guarda solo el código del país o territorio que estima Cloudflare. Todos los lectores de un mismo país comparten un punto fijo. Una VPN puede cambiar el país que aparece.",
              "When active, the map saves only the country or territory code estimated by Cloudflare. All readers in a country share a single fixed dot. A VPN can change the country shown.",
            )}
          </p>
          {data?.active && (
            <p>
              {ui(
                "Cloudflare procesa la dirección IP para estimar el país. El mapa no la guarda.",
                "Cloudflare processes the IP address to estimate the country. The map does not store it.",
              )}
            </p>
          )}
          <div className="refs">
            <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">
              Natural Earth ↗
            </a>
            <a
              href="https://developers.google.com/public-data/docs/canonical/countries_csv"
              target="_blank"
              rel="noreferrer"
            >
              Google · countries.csv ↗
            </a>
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0 ↗
            </a>
          </div>
        </details>
      </div>
      <div className="reader-map">
        <svg viewBox="0 0 720 360" aria-hidden="true">
          <image href="/images/readers-land.svg" width="720" height="360" />
          {codes.map((c) => (
            <g key={c} transform={"translate(" + points[c].join(" ") + ")"}>
              <title>{names.of(c)}</title>
              <circle r="13" fill="#ffcc60" opacity=".25" />
              <circle r="5" fill="#ffcc60" stroke="white" strokeWidth="2" />
            </g>
          ))}
        </svg>
        {demo && <span className="ui">{ui("Ejemplo", "Example")}</span>}
      </div>
    </section>
  );
}
