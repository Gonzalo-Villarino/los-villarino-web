import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ArrowLeft, ArrowRight, ArrowUpRight, List } from "lucide-react";
import { countryName, home } from "@/data";
import type { CountrySlug } from "@/data/types";
import { useLang } from "@/lib/i18n";
import { Rich } from "./Rich";
import { SmartLink } from "./SmartLink";

const flags: Record<CountrySlug, string> = {
  argentina: "ar",
  brasil: "br",
  chile: "cl",
  cuba: "cu",
  espana: "es",
  eeuu: "us",
  filipinas: "ph",
  mexico: "mx",
  peru: "pe",
  uruguay: "uy",
};
export function Flag({ slug }: { slug: CountrySlug }) {
  return (
    <img
      alt=""
      className="country-flag"
      src={"/flags/" + flags[slug] + ".svg"}
      width="24"
      height="18"
    />
  );
}

export function CountChart() {
  const { t, ui } = useLang();
  const s = home.surname;
  return (
    <figure className="ui counts">
      <strong>{t(s.barsTitle)}</strong>
      <p className="meta">{t(s.barsOver)}</p>
      {s.bars.map(({ slug, n }, i) => (
        <Link key={slug} className="bar" to="/paises/$slug" params={{ slug }}>
          <span>
            <Flag slug={slug} />
            {t(countryName(slug))}
          </span>
          <span className="bar-track" aria-hidden>
            <i
              style={{
                width: (100 * n) / s.bars[0]!.n + "%",
                background: "oklch(54% .128 " + (180 + i * 22) + ")",
              }}
            />
          </span>
          <b>{n.toLocaleString(ui("es-CL", "en-US"))}</b>
        </Link>
      ))}
      <Rich nodes={[s.caption]} />
    </figure>
  );
}

export function Numbers() {
  const { ui } = useLang();
  return (
    <section className="wrap chapter distribution numbers" id="cifras">
      <div className="numbers-story">
        <div className="numbers-intro">
          <div className="eyebrow">{ui("El apellido en cifras", "The surname in numbers")}</div>
          <h2 className="head2">
            {ui(
              "¿Dónde vivían más Villarino en 2014?",
              "Where did the most Villarinos live in 2014?",
            )}
          </h2>
          <p className="deck">
            {ui(
              "En 2014, Forebears estimó que 5.232 personas llevaban el apellido en Filipinas. En España, Argentina y México juntos eran 4.694.",
              "In 2014, Forebears estimated that 5,232 people in the Philippines bore the surname, compared with 4,694 in Spain, Argentina and Mexico combined.",
            )}
          </p>
          <p className="numbers-detail">
            {ui(
              "Los diez países de la gráfica suman 11.166 de las 11.417 personas estimadas en todo el mundo.",
              "The ten countries in the chart account for 11,166 of the estimated 11,417 people worldwide.",
            )}
          </p>
          <p className="numbers-detail">
            {ui(
              "El matrimonio de Edilberto Villarino en 1928 documenta el apellido en Cebú. Se desconoce cómo llegó a usarse allí.",
              "Edilberto Villarino’s 1928 marriage documents the surname in Cebu. How it came to be used there is unknown.",
            )}
          </p>
          <div className="refs">
            <Link to="/paises/$slug" params={{ slug: "filipinas" }} hash="caso">
              {ui("El índice de Cebú", "The Cebu record")} →
            </Link>
            <Link to="/paises">{ui("Atlas de países", "Country atlas")} →</Link>
            <a href="#nombres">{ui("Buscar un nombre", "Search for a name")} ↓</a>
          </div>
        </div>
        <aside className="history-count" aria-labelledby="history-question">
          <h3 id="history-question" className="display">
            {ui(
              "¿Cuántas personas han llevado el apellido a lo largo de la historia?",
              "How many people have ever borne the surname?",
            )}
          </h3>
          <p>
            {ui(
              "Al 25 de diciembre de 2026, el archivo no dispone de un censo mundial actualizado ni de un total histórico fiable. Una persona puede aparecer en su partida de bautismo, en la de matrimonio y en otros registros. Muchas otras no aparecen en las fuentes consultadas.",
              "As of 25 December 2026, the archive has no current global census or reliable all-time total. One person may appear in a baptism record, a marriage record and other documents. Many others never appear in the sources consulted.",
            )}
          </p>
        </aside>
      </div>
      <CountChart />
    </section>
  );
}

// Natural Earth 1:110m. Atlantic origin 125° W, 55° N, 5 units / degree.
// Inset origin 111.5° E, 21.8° N, 9 units / degree, inset offset 541,312.
// Pin, label center, leader elbow. The last seven places have no connecting path.
const sites: [number, number, number, number, number, number][] = [
  [582.5, 59.9, 493, 31, 551, 42],
  [333.1, 448, 414, 516, 380, 495],
  [271.7, 442.3, 291, 380, 291, 405],
  [259.7, 459.2, 125, 499, 201, 485],
  [266.9, 440.3, 122, 415, 200, 418],
  [42, 115.7, 77, 203, 64, 179],
  [39.2, 111.4, 86, 48, 86, 72],
  [344.2, 449.5, 426, 405, 394, 415],
  [651.3, 416.4, 624, 476, 621, 454],
  [229.9, 315.6, 106, 287, 166, 297],
  [213.2, 159.5, 268, 101, 245, 117],
  [375, 340, 452, 307, 409, 320],
];
const itinerary = [0, 1, 2, 3, 4];
const independent = [7, 9, 5, 10, 6, 8, 11];
export function RoutesMap() {
  const { t, ui } = useLang();
  const [current, change] = useState(0);
  const [pair, setPair] = useState<null | 1 | 2>(null);
  const select = (index: number) => {
    change(index);
    setPair(null);
  };
  function compare(next: 1 | 2) {
    if (pair === next) {
      setPair(null);
      return;
    }
    change(next);
    setPair(next);
  }
  const stop = home.places[current]!;
  const separate = current >= 5;
  const group = separate ? independent : itinerary;
  const index = group.indexOf(current);
  const move = (step: number) => select(group[(index + group.length + step) % group.length]!);
  const label = (i: number) => (i === 6 ? ui("EE. UU.", "USA") : t(home.places[i]!.title));
  return (
    <section className="chapter routes" id="rutas">
      <div className="wrap" id="ramas">
        <div className="eyebrow" id="lugares">
          {ui("Atlas interactivo · Diez países", "Interactive atlas · Ten countries")}
        </div>
        <h2 className="head2">{ui("El apellido en el mapa", "Mapping the surname")}</h2>
        <p className="deck">
          {ui(
            "Una partida de Buenos Aires nombra una parroquia gallega. Otra, en Santiago de Chile, apunta a Buenos Aires. ¿Cómo se conectan?",
            "A Buenos Aires marriage record names a Galician parish. Another, in Santiago, Chile, points to Buenos Aires. How do they connect?",
          )}{" "}
          {t(home.map.note)}
        </p>
        <div className="route-grid">
          <div>
            <div
              className="voyage"
              role="group"
              aria-label={ui("Elegir lugar en el mapa", "Choose a place on the map")}
            >
              <svg viewBox="0 0 725 550" aria-hidden="true">
                <image href="/images/atlantic-land.svg" width="725" height="550" />
                <defs>
                  <pattern id="meridian" width="50" height="50" patternUnits="userSpaceOnUse">
                    <path d="M50 0H0V50" fill="none" stroke="white" opacity=".18" />
                  </pattern>
                </defs>
                <rect width="725" height="550" fill="url(#meridian)" />
                <text
                  transform="translate(482 212) rotate(-54)"
                  className="sea-label"
                  textAnchor="middle"
                >
                  {ui("Océano Atlántico", "Atlantic Ocean")}
                </text>
                <rect
                  x="541"
                  y="312"
                  width="170"
                  height="200"
                  rx="6"
                  fill="var(--ocean)"
                  stroke="#93b6ac"
                />
                <image href="/images/cebu-land.svg" x="541" y="312" width="170" height="200" />
                {pair && (
                  <path
                    fill="none"
                    stroke="var(--wheat)"
                    strokeWidth="3"
                    strokeDasharray="7 6"
                    d={
                      pair === 1
                        ? "M582.5 59.9 Q397 128 333.1 448"
                        : "M333.1 448 Q303 426 271.7 442.3"
                    }
                  />
                )}
                {sites.map(([x, y, tx, ty, ex, ey], i) => (
                  <g
                    key={i}
                    color={pair && (i === pair || i === pair - 1) ? "var(--wheat)" : "var(--ice)"}
                  >
                    <path
                      d={"M" + x + " " + y + "L" + ex + " " + ey + "L" + tx + " " + ty}
                      stroke="currentColor"
                      strokeWidth="1.4"
                      fill="none"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={i === current ? 6 : 4.3}
                      fill="currentColor"
                      stroke="var(--ocean)"
                      strokeWidth="1.6"
                    />
                  </g>
                ))}
                <circle
                  cx={sites[current]![0]}
                  cy={sites[current]![1]}
                  r={10}
                  stroke="white"
                  strokeWidth="2.5"
                  fill="none"
                />
              </svg>
              {sites.map(([, , x, y], i) => (
                <button
                  type="button"
                  key={i}
                  style={{ left: (x / 725) * 100 + "%", top: (y / 550) * 100 + "%" }}
                  className={pair && (i === pair || i === pair - 1) ? "" : "apart"}
                  aria-controls="stop"
                  aria-pressed={current === i}
                  onClick={() => select(i)}
                >
                  {label(i)}
                </button>
              ))}
            </div>
            <div className="route-key ui">
              <b>{ui("Comparar documentos", "Compare records")}</b>
              <div className="compare-pair">
                {([1, 2] as const).map((k) => (
                  <button key={k} aria-pressed={pair === k} onClick={() => compare(k)}>
                    {k === 1 ? "Pablo · 1789" : "Francisco · 1828"}
                  </button>
                ))}
              </div>
              <div role="status">
                {pair ? (
                  <>
                    <strong>
                      {pair === 1
                        ? "Pablo Villarino · Bembibre / Buenos Aires"
                        : "Francisco Villarino · Buenos Aires / Santiago"}
                    </strong>
                    <br />
                    {ui(
                      "Origen y lugar de matrimonio. La línea no representa una ruta. Falta confirmar el vínculo entre Pablo y Francisco.",
                      "Birthplace and place of marriage. The line is not a travel route. The link between Pablo and Francisco remains unconfirmed.",
                    )}{" "}
                    <SmartLink l={home.places[1]!.refs[pair - 1]!.l}>
                      {ui("Ver partida", "See record")} · {pair === 1 ? "1789" : "1828"}
                    </SmartLink>
                  </>
                ) : (
                  ui(
                    "Cada lugar abre una ficha. Al elegir un nombre se unen los dos lugares que menciona su partida de matrimonio.",
                    "Select a place to open a record. Choose a name to connect the two places in that person’s marriage record.",
                  )
                )}
              </div>
            </div>
          </div>
          <div className="logbook">
            <div className="mode ui">
              <button aria-pressed={!separate} onClick={() => select(0)}>
                {ui("Chile y posibles vínculos", "Chile and possible links")}
              </button>
              <button aria-pressed={separate} onClick={() => select(independent[0]!)}>
                {ui("Otras pistas", "Other clues")}
              </button>
            </div>
            <select
              className="stop-select ui"
              aria-label={ui("Elegir lugar", "Choose a place")}
              value={current}
              onChange={(e) => select(Number(e.target.value))}
            >
              {home.places.map((p, i) => (
                <option value={i} key={i}>
                  {t(p.title)} · {t(p.over)}
                </option>
              ))}
            </select>
            <div className="stepper ui">
              <button onClick={() => move(-1)} aria-label={ui("Lugar anterior", "Previous place")}>
                <ArrowLeft size={19} />
              </button>
              <b>
                {index + 1} / {group.length}
              </b>
              <button onClick={() => move(1)} aria-label={ui("Lugar siguiente", "Next place")}>
                <ArrowRight size={19} />
              </button>
            </div>
            <div aria-live="polite" id="stop" aria-atomic="true">
              <div className="eyebrow">{t(stop.over)}</div>
              <h3 className="display">
                <Flag slug={stop.slug} />
                {t(stop.title)}
              </h3>
              <p>{t(stop.text)}</p>
              {current === 1 && !pair && (
                <p className="caution">
                  {ui(
                    "Falta confirmar que los esposos de 1789 fueran los padres de Francisco.",
                    "It remains uncertain whether the couple married in 1789 were Francisco’s parents.",
                  )}
                </p>
              )}
              {separate && (
                <p className="caution">
                  {ui(
                    "Se desconoce si existe parentesco con la rama chilena.",
                    "Kinship with the Chilean branch remains unknown.",
                  )}
                </p>
              )}
              <div className="refs">
                {stop.refs.map((ref, i) => (
                  <SmartLink key={i} l={ref.l}>
                    {t(ref.label)}
                  </SmartLink>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="endmap ui">
          <a
            href="https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/"
            target="_blank"
            rel="noreferrer"
          >
            Natural Earth · 1:110 M <ArrowUpRight size={15} />
          </a>
          <a href="#cifras">{ui("El apellido en cifras", "The surname in numbers")} ↓</a>
        </div>
      </div>
    </section>
  );
}

function ArchiveIndex() {
  const { ui } = useLang();
  const [open, setOpen] = useState(false);
  const label = ui("Índice del archivo", "Archive index");
  const sections = [
    ["villarino-en-el-mapa", ui("Curiosidades del mundo", "Fun facts around the world")],
    ["rutas", ui("Explorar el mapa", "Explore the map")],
    ["origenes", ui("Primeros registros", "Early records")],
    ["cifras", ui("El apellido en cifras", "The surname in numbers")],
    ["nombres", ui("Buscar nombres de pila", "Find first names")],
    ["aportar", ui("Aportar o corregir", "Contribute or correct")],
    ["visitas", ui("Mapa de lectores", "Reader map")],
  ] as const;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="archive-index ui">
        <List size={18} aria-hidden />
        {label}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={16}
        sideOffset={8}
        className="max-h-[var(--radix-popover-content-available-height)] overflow-y-auto rounded-2xl p-2"
        aria-label={label}
      >
        <nav className="archive-menu ui" aria-label={label} onClick={() => setOpen(false)}>
          {sections.map(([id, text]) => (
            <a key={id} href={"#" + id}>
              {text}
              <ArrowRight size={16} aria-hidden />
            </a>
          ))}
          <Link to="/paises/$slug" params={{ slug: "espana" }} hash="heraldica">
            {ui("Tres escudos de Galicia", "Three Galician coats of arms")}{" "}
            <ArrowUpRight size={16} aria-hidden />
          </Link>
        </nav>
      </PopoverContent>
    </Popover>
  );
}

export function Highlights() {
  const { ui } = useLang();
  return (
    <section className="wrap highlights" id="curiosidades">
      <div className="highlight-title">
        <h2 className="head2">{ui("¿Cuántos Villarino hay?", "How many Villarinos are there?")}</h2>
        <ArchiveIndex />
      </div>
      <div className="facts">
        <a href="#cifras">
          <strong>{ui("11.417", "11,417")}</strong>
          {ui(
            "personas en el mundo, según la estimación de Forebears para 2014.",
            "people worldwide, according to the 2014 estimate from Forebears.",
          )}
        </a>
        <a href="#cifras">
          <strong>{ui("46 %", "46%")}</strong>
          {ui(
            "del total estimado vivía en Filipinas. ¡Más que en España, Argentina y México juntos!",
            "of the estimated total lived in the Philippines. More than in Spain, Argentina and Mexico combined!",
          )}
        </a>
        <a href="#r1321">
          <strong>{ui("705 años", "705 years")}</strong>
          {ui(
            "separan la mención de Pedro Villarino en Oseira en 1321 del año 2026. Las menciones no demuestran una línea familiar continua.",
            "separate the 1321 mention of Pedro Villarino in Oseira from 2026. These mentions do not prove a continuous family line.",
          )}
        </a>
      </div>
    </section>
  );
}
