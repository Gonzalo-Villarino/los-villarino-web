import { markers } from "@/data/markers";
import { useLang } from "@/lib/i18n";
import { artwork, imageUrl } from "@/data";
import { Maximize2 } from "lucide-react";
import { Plate } from "./Viewer";
import { useViewer } from "./viewer-context";
import type { ReactNode } from "react";

// Geographic labels only. The report has no migration maps at these two levels.
function RegionGuide({ iberia }: { iberia: boolean }) {
  const { ui } = useLang();
  const labels: [number, number, string][] = iberia
    ? [
        [118, 77, ui("Península ibérica", "Iberian Peninsula")],
        [124, 143, ui("Noroeste de África", "Northwest Africa")],
      ]
    : [
        [174, 78, ui("Sur de Europa", "Southern Europe")],
        [181, 146, ui("Norte de África", "North Africa")],
        [329, 236, ui("África oriental", "East Africa")],
      ];
  return (
    <svg
      className="geo-guide"
      role="img"
      aria-label={labels.map((row) => row[2]).join(", ")}
      viewBox={iberia ? "0 36 260 150" : "0 27 475 254"}
    >
      <image href="/images/med-land.svg" width="475" height="310" />
      {labels.map(([x, y, text]) => (
        <g
          key={text}
          transform={"translate(" + x + " " + y + ") scale(" + (iberia ? 0.72 : 1) + ")"}
        >
          <rect x="-95" y="-16" width="190" height="32" rx="16" fill="var(--teal)" />
          <text textAnchor="middle" y="5" fill="white" fontSize="16" fontWeight="600">
            {text}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function MarkerPanel({ step, children }: { step: number; children: ReactNode }) {
  const { ui, t } = useLang();
  const { openImage } = useViewer();
  const { name, key, call } = markers[step]!;
  const original = step < 2;
  const artKey = "map" + key;
  const info = artwork["snp" + key]!;
  return (
    <div className="branchinfo" id="marker-panel">
      <figure key={name} className="marker-graphic ui">
        <div className="eyebrow">
          {original
            ? ui("Mapa de 23andMe", "23andMe map")
            : ui("Mapa del archivo · Contexto regional", "Archive map · Regional context")}{" "}
          · {name}
        </div>
        {original ? (
          <button
            type="button"
            onClick={() => openImage(artKey)}
            aria-label={ui("Ampliar mapa de ", "Enlarge map of ") + name}
          >
            <picture>
              <source media="(max-width: 720px)" srcSet={imageUrl(name + "-mobile.png")} />
              <img
                width="1660"
                height="700"
                src={imageUrl(name + ".png")}
                alt={t(artwork[artKey]!.title)}
              />
            </picture>
            <Maximize2 aria-hidden size={18} />
          </button>
        ) : (
          <RegionGuide iberia={step === 3} />
        )}
        <figcaption>
          {original
            ? ui(
                "Las flechas representan una posible dispersión de poblaciones antiguas. No describen los viajes de una familia Villarino.",
                "Arrows show the possible spread of ancient populations. They do not trace the travels of a Villarino family.",
              )
            : ui(
                "El informe no incluye un mapa para esta rama. El archivo sitúa algunas regiones citadas en el estudio, sin trazar rutas ni estimar frecuencias.",
                "The report provides no map for this branch. This guide locates selected regions mentioned in the study, without suggesting routes or frequencies.",
              )}{" "}
          {!original && (
            <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">
              Natural Earth ↗
            </a>
          )}
        </figcaption>
      </figure>
      <div className="marker-reading">
        <div aria-live="polite" aria-atomic="true">
          {children}
          <p className="ui call">
            <b>{t(info.title)}</b>
            {" · "}
            {call
              ? ui("Lectura ", "Reading ") + call
              : ui("No genotipado · Rama inferida", "Not genotyped · Branch inferred")}
          </p>
        </div>
        <Plate artKey={"snp" + key} eager />
      </div>
    </div>
  );
}
