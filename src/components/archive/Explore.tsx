import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Compass, Mail, Maximize2, Search, Shuffle } from "lucide-react";
import { COUNTRIES, home, documents, world, imageUrl, PAINTING_URL, countryName } from "@/data";
import { editor } from "@/data/editor";
import type { CountrySlug } from "@/data/types";
import { useLang } from "@/lib/i18n";
import { Plate } from "./Viewer";
import { useViewer } from "./viewer-context";
import { Rich } from "./Rich";
import { CountChart, Flag } from "./Atlas";
import { SmartLink } from "./SmartLink";

export function Hero() {
  const { ui, t } = useLang();
  const { openImage } = useViewer();
  return (
    <section className="wrap port">
      <div className="enter intro">
        <div className="eyebrow">
          <span className="sun" /> {ui("Archivo de un apellido", "A surname archive")}
        </div>
        <h1 className="display">{ui("Los Villarino", "The Villarinos")}</h1>
        <p className="slogan">
          {ui("Un apellido, muchas historias.", "One surname, many stories.")}
        </p>
        <p className="surname-note">
          {ui(
            "El archivo incluye a quienes llevan Villarino como primer o segundo apellido. Compartir el apellido Villarino no implica necesariamente un parentesco genealógico ni un origen familiar común.",
            "The archive includes people who have Villarino as their first or second surname. Sharing the Villarino surname does not necessarily imply a genealogical relationship or a common family origin.",
          )}
        </p>
        <div className="actions">
          <Link className="action solid" to="/paises">
            <Compass size={19} />
            {ui("Explorar países", "Explore countries")}
          </Link>
          <Link className="action" to="/documentos">
            <Search size={18} />
            {ui("Buscar documentos", "Search records")}
          </Link>
        </div>
        <a className="intro-contact ui" href="#aportar">
          <Mail size={16} aria-hidden />
          {ui("Sugerir un nombre o una historia", "Suggest a name or story")}
        </a>
      </div>
      <figure className="enter enter-2 portview">
        <button
          onClick={() => openImage("valpo1844")}
          aria-label={ui("Ampliar el cuadro y ver créditos", "Open painting and credits")}
        >
          <img
            fetchPriority="high"
            src={PAINTING_URL}
            width="2600"
            height="2177"
            alt={t(home.hero.alt)}
          />
          <span>
            <Maximize2 size={17} />
          </span>
        </button>
        <figcaption className="ui">
          <div>
            <b>Valparaíso, Chile · 1844</b>
            <small>
              {ui("Uno de los lugares del archivo.", "One of the places in the archive.")}
            </small>
          </div>
          <button onClick={() => openImage("valpo1844")}>
            J. M. Rugendas <ArrowUpRight size={13} />
          </button>
        </figcaption>
      </figure>
    </section>
  );
}

export function CountryShortcuts() {
  const { t, ui } = useLang();
  return (
    <nav
      className="wrap country-shortcuts ui"
      aria-label={ui("Explorar por país", "Explore by country")}
    >
      {COUNTRIES.map(({ slug, name }) => (
        <Link key={slug} to="/paises/$slug" params={{ slug }}>
          <Flag slug={slug} />
          {t(name)}
        </Link>
      ))}
    </nav>
  );
}

export function Earliest() {
  const { t, ui } = useLang();
  return (
    <section id="origenes" className="early chapter">
      <div className="wrap">
        <div className="eyebrow">
          {ui("Galicia · Primeros registros", "Galicia · Early records")}
        </div>
        <h2 className="head2">
          {ui("¿Desde cuándo aparece Villarino?", "How far back does Villarino go?")}
        </h2>
        <div className="evidence">
          {home.records.map((r) => (
            <article id={r.id} key={r.id}>
              <div className="date-row">
                <strong className="display">{r.year}</strong>
                <span>{t(r.label || r.kind)}</span>
              </div>
              <h3>{t(r.title)}</h3>
              <Plate artKey={r.image} />
              <blockquote>{t(r.quote)}</blockquote>
              <SmartLink l={{ url: r.source.url }} className="src-link">
                {t(r.source.label)}
              </SmartLink>
              <p>{t(r.text)}</p>
              <details>
                <summary>{t(r.summary)}</summary>
                <p>{t(r.reading)}</p>
              </details>
            </article>
          ))}
        </div>
        <p className="reading-note">{t(home.records[1]?.note)}</p>
        <nav className="later" aria-label={ui("Cronología de España", "Spain timeline")}>
          {home.timeline.slice(3).map((d) => (
            <SmartLink key={d.year} id={"fecha-" + d.year} l={d.l}>
              <b>{d.year}</b> <span>{t(d.label)}</span> <ArrowRight size={18} aria-hidden />
            </SmartLink>
          ))}
        </nav>
      </div>
    </section>
  );
}

export function Countries({ full = false }: { full?: boolean }) {
  const { t, ui, en } = useLang();
  const [active, select] = useState<CountrySlug | null>(null);
  const ordered = [...COUNTRIES].sort((a, b) =>
    t(a.name).localeCompare(t(b.name), en ? "en" : "es"),
  );
  const pins: Partial<Record<CountrySlug, [number, number]>> = {
    chile: [289, 441],
    argentina: [326, 465],
    uruguay: [386, 409],
  };
  const focus = active && world.countries[active];
  const focusPin = active && pins[active];
  return (
    <section id="ramas" className="chapter geography">
      <div className="wrap">
        <div id="lugares" className="eyebrow">
          {ui("Atlas · Diez países", "Atlas · Ten countries")}
        </div>
        {full ? (
          <h1 className="head2">{t(home.map.h2)}</h1>
        ) : (
          <h2 className="head2">{t(home.map.h2)}</h2>
        )}
        <p className="deck">{t(home.map.note)}</p>
        <div className="atlas-grid">
          <div className="chart">
            <svg viewBox={"0 0 " + world.w + " " + world.h} aria-hidden="true">
              <path d={world.land} fill="currentColor" />
              {COUNTRIES.map(({ slug }) => {
                const v = world.countries[slug],
                  pin = pins[slug];
                return (
                  <g key={slug}>
                    <path d={v.d} fill={active === slug ? "var(--persimmon)" : "var(--teal)"} />
                    {pin && (
                      <path
                        d={"M" + v.cx + " " + v.cy + " L" + pin[0] + " " + pin[1]}
                        stroke="var(--navy)"
                        strokeWidth="1.6"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
            {COUNTRIES.map(({ slug, name }) => {
              const v = world.countries[slug],
                [x, y] = pins[slug] ?? [v.cx, v.cy];
              return (
                <Link
                  to="/paises/$slug"
                  params={{ slug }}
                  key={slug}
                  aria-label={t(name)}
                  onFocus={() => select(slug)}
                  onBlur={() => select(null)}
                  onMouseEnter={() => select(slug)}
                  onMouseLeave={() => select(null)}
                  className={"pin " + (slug === active ? "chosen" : "")}
                  style={{ left: (x / world.w) * 100 + "%", top: (y / world.h) * 100 + "%" }}
                />
              );
            })}
            {focus && active && (
              <span
                className="place-name"
                style={{
                  left: ((focusPin?.[0] ?? focus.cx) / world.w) * 100 + "%",
                  top: ((focusPin?.[1] ?? focus.cy) / world.h) * 100 + "%",
                }}
              >
                {t(countryName(active))}
              </span>
            )}
          </div>
          <div className="directory">
            {ordered.map(({ name, slug }) => (
              <Link
                to="/paises/$slug"
                key={slug}
                params={{ slug }}
                onFocus={() => select(slug)}
                onBlur={() => select(null)}
                onMouseEnter={() => select(slug)}
                onMouseLeave={() => select(null)}
                className={active === slug ? "chosen" : ""}
              >
                {t(name)}
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </div>
        <div className="legend ui">
          <span>
            {ui(
              "Los puntos indican países con registros, sin trazar rutas familiares.",
              "Dots mark countries with records. They do not trace family migrations.",
            )}
          </span>
          <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">
            Natural Earth ↗
          </a>
        </div>
        {!full && (
          <Link className="src-link" to="/paises" hash="apellido">
            {ui(
              "Ver lugares y distribución del apellido",
              "Explore places and surname distribution",
            )}{" "}
            →
          </Link>
        )}
      </div>
    </section>
  );
}

export function Places() {
  const { t, ui } = useLang();
  const s = home.surname;
  return (
    <div className="wrap chapter" id="apellido">
      <div className="eyebrow">{t(s.over)}</div>
      <h2 className="head2">{t(s.h2)}</h2>
      <div className="distribution">
        <div className="arch">
          <Rich nodes={[...s.body, s.refs]} />
        </div>
        <CountChart />
      </div>
      <h2 className="head2 mt-16">
        {ui("Los lugares en los documentos", "Places in the records")}
      </h2>
      <div className="place-list">
        {home.places.map((p, i) => (
          <details key={i}>
            <summary>
              {t(p.title)} <small>{t(p.over)}</small>
            </summary>
            <p>{t(p.text)}</p>
            <div className="refs">
              {p.refs.map((a, j) => (
                <SmartLink key={j} l={a.l}>
                  {t(a.label)}
                </SmartLink>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

export function Discovery() {
  const { ui, t } = useLang();
  const { openImage } = useViewer();
  const choices = documents.filter((d) => d.image);
  const [last, set] = useState(-1);
  function surprise() {
    const n = (last + 1 + Math.floor(Math.random() * (choices.length - 1))) % choices.length;
    set(n);
    openImage(choices[n]!.image!);
  }
  return (
    <section className="discovery">
      <div className="wrap">
        <div>
          <div className="eyebrow">{ui("El archivo en imágenes", "The archive in pictures")}</div>
          <h2 className="head2">{ui("¿Qué cuenta una página?", "What can one page tell us?")}</h2>
          <div className="actions">
            <button className="action" onClick={surprise}>
              <Shuffle size={18} />
              {ui("Sorpréndeme", "Surprise me")}
            </button>
            <Link to="/documentos" className="ui">
              {ui(
                "Ver las " + documents.length + " fuentes",
                "See all " + documents.length + " sources",
              )}{" "}
              →
            </Link>
          </div>
        </div>
        <button
          className="sample"
          onClick={() => openImage("partida")}
          aria-label={ui("Ver la partida de matrimonio de 1789", "Open the 1789 marriage record")}
        >
          <img
            src={imageUrl("partida.png")}
            alt={ui(
              "Partida de matrimonio de Pablo Villarino, 1789",
              "Pablo Villarino’s marriage record, 1789",
            )}
            loading="lazy"
          />
          <span className="ui">Buenos Aires, 1789 ↗</span>
        </button>
      </div>
    </section>
  );
}

export function Contribute() {
  const { ui } = useLang();
  const subject = ui(
    "Archivo Villarino · Aporte o corrección",
    "Villarino Archive · Contribution or correction",
  );
  return (
    <section className="wrap contribute" id="aportar" aria-labelledby="contribution-title">
      <div>
        <div className="eyebrow">{ui("Aportes al archivo", "Contributions to the archive")}</div>
        <h2 className="display" id="contribution-title">
          {ui("¿Quién forma parte del Archivo Villarino?", "Who belongs in the Villarino Archive?")}
        </h2>
        <p>
          {ui(
            "El archivo reúne historias de personas que llevan Villarino como primer o segundo apellido, sin importar su nacionalidad ni dónde vivan. Los árboles familiares también pueden incluir a descendientes que ya no llevan el apellido cuando hay documentos que acreditan el vínculo.",
            "The archive welcomes stories of people who have Villarino as a first or second surname, wherever they live and whatever their nationality. Family trees can also include descendants who no longer carry the surname when records document the connection.",
          )}
        </p>
        <p className="ui">
          {ui(
            "Para proponer una entrada o corregir un dato, basta con enviar por correo el nombre, el país y, si se conoce, un enlace a una fuente pública.",
            "To suggest an entry or correct a detail, email the name, the country and a link to a public source if available.",
          )}
        </p>
        <p className="ui">
          {ui(
            "Para incluir a una persona viva se pide su permiso. Los documentos privados y los datos personales sensibles deben quedar fuera del correo.",
            "Please get permission before suggesting a living person. Please leave private records and sensitive personal details out of the email.",
          )}
        </p>
      </div>
      <div className="contribute-contact ui">
        <span>{ui("Contacto del editor", "Contact the editor")}</span>
        <strong>{editor.name}</strong>
        <a
          className="action solid"
          href={"mailto:" + editor.email + "?subject=" + encodeURIComponent(subject)}
        >
          <Mail size={18} aria-hidden />
          {editor.email}
        </a>
      </div>
    </section>
  );
}
