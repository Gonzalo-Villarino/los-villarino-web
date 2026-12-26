import { useRef, useEffect, useSyncExternalStore } from "react";
import points from "@/data/country-points.json";
import { useLang } from "@/lib/i18n";
import { refreshCountries, subscribe, snapshot, serverSnapshot } from "@/lib/readerUpdates";

export function ReaderSignal() {
  useEffect(() => {
    const update = () => void refreshCountries();
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("online", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("online", update);
    };
  }, []);
  return null;
}

export function Readers() {
  const { ui, lang } = useLang();
  const { codes, status } = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const check = () => {
      const bounds = section.current?.getBoundingClientRect();
      if (bounds && bounds.bottom > 0 && bounds.top < window.innerHeight) void refreshCountries();
    };
    const observer =
      typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(check) : null;
    if (section.current) observer?.observe(section.current);
    const timer = window.setInterval(check, 60000);
    return () => {
      observer?.disconnect();
      window.clearInterval(timer);
    };
  }, []);
  const names = new Intl.DisplayNames([lang], { type: "region" });
  return (
    <section className="wrap readers" id="visitas" ref={section}>
      <div>
        <div className="eyebrow">{ui("Lectores", "Readers")}</div>
        <h2 className="head2">
          {ui("¿Desde dónde se lee el archivo?", "Where are people reading from?")}
        </h2>
        <p className="ui">
          {ui(
            "Cada punto verde marca un país o territorio desde donde alguien visitó el archivo. El punto permanece después de la visita.",
            "Each green dot marks a country or territory where someone visited the archive. The dot stays after the visit ends.",
          )}
        </p>
        <p className="ui reader-countries" role="status">
          {codes
            .map((c) => names.of(c) ?? c)
            .sort((a, b) => a.localeCompare(b, lang))
            .join(" · ")}
        </p>
        {status === "offline" && (
          <p className="ui">
            <small>
              {ui(
                "Últimos datos disponibles. No se pudo actualizar el mapa.",
                "Showing the last available countries. The map could not refresh.",
              )}
            </small>
          </p>
        )}
        <details className="ui">
          <summary>{ui("Acerca del mapa", "About the map")}</summary>
          <p>
            {ui(
              "Las primeras visitas desde Chile, Estados Unidos y Suiza figuran en el informe de Lovable Analytics consultado el 26 de diciembre de 2026. Desde entonces, cada país nuevo se añade automáticamente. El mapa se actualiza cada minuto mientras está visible.",
              "The Lovable Analytics report checked on 26 December 2026 showed visits from Chile, Switzerland and the United States. New countries are added automatically. The map refreshes every minute while in view.",
            )}
          </p>
          <p>
            {ui(
              "Cloudflare estima el país a partir de la dirección IP. El mapa solo guarda el código del país. Una VPN puede cambiar el resultado. Las visitas con Do Not Track o Global Privacy Control activados no añaden puntos.",
              "Cloudflare estimates the country from the IP address. The map stores only the country code. A VPN can change the result. Visits with Do Not Track or Global Privacy Control enabled do not add dots.",
            )}
          </p>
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
      <div className="reader-map" data-map-status={status}>
        <svg viewBox="0 0 720 360" aria-hidden="true">
          <image href="/images/readers-land.svg" width="720" height="360" />
          {codes.map((c, i) => (
            <g key={c} data-country={c} transform={"translate(" + points[c].join(" ") + ")"}>
              <title>{names.of(c)}</title>
              <circle
                className="reader-pulse"
                r="12"
                fill="#48ffa0"
                opacity=".3"
                style={{ animationDelay: -i * 0.87 + "s" }}
              />
              <circle
                className="reader-dot"
                r="5.5"
                fill="#39f788"
                stroke="#effff6"
                strokeWidth="1.8"
                style={{ animationDelay: -i * 0.87 + "s" }}
              />
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
