import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Plus, X } from "lucide-react";
import { portraitFor } from "@/data/gallery";
import { countryName, documents, home, imageUrl, slugFromSpanishName } from "@/data";
import type { CountrySlug, ProfileT } from "@/data/types";
import { useLang } from "@/lib/i18n";
import { SmartLink } from "./SmartLink";
import { Flag } from "./Atlas";

import { matches, profilesFor } from "@/lib/profiles";
export function PeopleSearch({
  query,
  onQuery,
  shown,
  total,
  local = false,
}: {
  query: string;
  onQuery: (s: string) => void;
  shown: number;
  total: number;
  local?: boolean;
}) {
  const { ui } = useLang();
  return (
    <div className="directory-search name-input ui" role="search">
      <label htmlFor="find-person">
        {local
          ? ui("Buscar en este país", "Search this country")
          : ui("Buscar por nombre, país o actividad", "Search by name, country or activity")}
      </label>
      <div>
        <Search size={20} aria-hidden />
        <input
          id="find-person"
          aria-describedby="directory-scope"
          type="search"
          autoComplete="off"
          value={query}
          placeholder={
            local
              ? ui("Nombre, lugar o actividad…", "Name, place or activity…")
              : ui("Ej. Javiera, Perú, cine…", "Try Javiera, Peru, film…")
          }
          onChange={(e) => onQuery(e.currentTarget.value)}
        />
        {query && (
          <button
            type="button"
            aria-label={ui("Borrar búsqueda", "Clear search")}
            onClick={() => {
              onQuery("");
              document.getElementById("find-person")?.focus();
            }}
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </div>
      <p role="status">
        {query.trim()
          ? ui(`${shown} de ${total} fichas del archivo`, `${shown} of ${total} archive entries`)
          : local
            ? ui(`${total} fichas en el archivo`, `${total} entries in the archive`)
            : ui(
                `${total} fichas en diez países. Una persona puede aparecer en varios países.`,
                `${total} entries across ten countries. A person may appear under more than one country.`,
              )}
      </p>
      <p id="directory-scope">
        {ui(
          "Las fichas representan una selección de personas documentadas hasta la fecha. Su número refleja el avance de la investigación en cada país y no la distribución real del apellido.",
          "These entries feature a selection of people documented so far. The number of profiles reflects how much research has been done in each country. It does not measure how common the surname is there.",
        )}
      </p>
    </div>
  );
}
export function Suggest({ slug }: { slug?: CountrySlug | undefined }) {
  const { ui, t } = useLang();
  return (
    <details className="dir-suggest ui">
      <summary>
        <Plus size={18} aria-hidden />{" "}
        {ui("Sugerir, corregir o retirar una ficha", "Suggest, correct or remove an entry")}
      </summary>
      <p>
        {ui(
          "Para incorporar una historia, basta indicar el nombre, el país y un enlace a una fuente pública. Para proponer a una persona viva, se pide su permiso de antemano. También se pueden solicitar correcciones o el retiro de una ficha sin enviar datos privados.",
          "A name, a country and a link to a public source are enough to suggest a story. For a living person, please ask their permission first. Corrections or removal can also be requested without sending private details.",
        )}
      </p>
      <p>
        {ui("Asunto sugerido", "Suggested subject")} ·{" "}
        <strong>Archivo Villarino{slug ? " · " + t(countryName(slug)) : ""}</strong>
      </p>
      <a
        className="src-link"
        target="_blank"
        rel="noopener noreferrer"
        href="https://gonzalovillarino.com/#contact"
      >
        {ui("Contacto del editor", "Contact the editor")} ↗
      </a>
    </details>
  );
}
const philippinesCount = profilesFor("filipinas").length;
const philippinesEstimate = home.surname.bars.find((c) => c.slug === "filipinas")?.n;

export function PhilippinesScope() {
  const { ui } = useLang();
  if (!philippinesEstimate) return null;
  const estimate = philippinesEstimate.toLocaleString(ui("es-CL", "en-US"));
  return (
    <p>
      {ui("En 2014, ", "In 2014, ")}
      <a
        className="underline underline-offset-2"
        href="https://forebears.io/surnames/villarino"
        target="_blank"
        rel="noopener noreferrer"
      >
        Forebears
      </a>
      {ui(
        ` estimó que ${estimate} personas llevaban el apellido Villarino en Filipinas. Las ${philippinesCount} historias del siglo XXI incluyen apellidos con guion, como Toting-Villarino. Algunas fichas se basan en resultados de exámenes profesionales. Aprobar un examen no indica si la persona ejerce hoy esa profesión.`,
        ` estimated that ${estimate} people in the Philippines bore the surname Villarino. The ${philippinesCount} stories from the 21st century include hyphenated surnames such as Toting-Villarino. Some entries document a professional exam the person passed. The results do not indicate whether the person currently works in that field.`,
      )}
    </p>
  );
}

export function DirectoryInfo({ slug }: { slug?: CountrySlug | undefined }) {
  const { ui } = useLang();
  return (
    <div className="directory-info" id="contribuir">
      {slug === "filipinas" ? (
        <PhilippinesScope />
      ) : (
        <p>
          {ui(
            "Villarino puede ser el primer o el segundo apellido, o formar parte de un apellido compuesto. Cualquier historia documentada tiene cabida, desde una obra de teatro local hasta una tesis. Si falta un nombre, se puede sugerir una ficha.",
            "Villarino can be a first or second surname or part of a compound surname. Any documented story can belong here, from a local play to a thesis. If a name is missing, you can suggest an entry.",
          )}
        </p>
      )}
      <Suggest slug={slug} />
    </div>
  );
}
function ProfilePhoto({ id }: { id: string }) {
  const { t, ui } = useLang();
  const portrait = portraitFor(id);
  if (!portrait) return null;
  return (
    <a
      className="profile-photo"
      href={portrait.source}
      target="_blank"
      rel="noreferrer"
      aria-label={ui("Fuente de la foto de ", "Photo source for ") + t(portrait.name)}
      title={t(portrait.credit) + (portrait.license ? " · " + portrait.license.name : "")}
    >
      <img
        src={imageUrl(portrait.file)}
        alt={t(portrait.name)}
        width="86"
        height="86"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.hidden = true;
        }}
      />
    </a>
  );
}

export function ProfileGrid({ profiles }: { profiles: ProfileT[] }) {
  const { ui, t } = useLang();
  return (
    <div className="profiles">
      {profiles.map((p) => (
        <article key={p.id} id={p.id}>
          <ProfilePhoto id={p.id} />
          <div className="eyebrow">{t(p.over).split(" · ").at(-1)}</div>
          <h3>
            {t(p.name)}
            {p.degree && ", " + p.degree}
          </h3>
          {p.text.map((x, i) => (
            <p key={i}>{t(x)}</p>
          ))}
          <div className="refs">
            {p.links.map((l) => (
              <SmartLink key={l.url} l={{ url: l.url }}>
                {t(l.label)}
              </SmartLink>
            ))}
          </div>
          {p.id === "xxi-uruguay" && (
            <details>
              <summary>{ui("Extracto de la ficha", "Record excerpt")}</summary>
              <p lang="es">
                «2015 VIVIENDA PARA UN HISTORIADOR OBRA CARIBE ORIENTAL COSTA DE ORO CANELONES.
                Autor: Arq. Hernando Villarino.»
              </p>
              <a
                className="src-link"
                target="_blank"
                rel="noreferrer"
                href="https://cv.fadu.edu.uy/pluginfile.php/1782/mod_data/content/28879/cv_gr%C3%A1fico_VILLARINO_HERNANDO.pdf#page=65"
              >
                FADU · CV gráfico, p. 65 ↗
              </a>
              <p className="meta">
                {ui(
                  "La FADU puede limitar el acceso a la ficha.",
                  "FADU may restrict access to the record.",
                )}
              </p>
            </details>
          )}
        </article>
      ))}
    </div>
  );
}
export function CountryDirectory({ slug }: { slug: CountrySlug }) {
  const { ui, t } = useLang();
  const [query, setQuery] = useState("");
  const all = profilesFor(slug);
  const group = profilesFor(slug, query);
  const records = documents.filter(
    (d) =>
      slugFromSpanishName(d.country) === slug &&
      d.category[0] !== "Siglo XXI" &&
      d.entry &&
      matches([d.title, d.year, d.cite, d.category].flat().join(" "), query),
  );
  return (
    <section className="people-country local-directory" id="personas">
      <div className="eyebrow">{ui("Directorio por país", "Country directory")}</div>
      <h2 className="display">
        <Flag slug={slug} />
        {t(countryName(slug))} · {ui("Siglo XXI", "21st century")}
      </h2>
      <div className="directory-top">
        <PeopleSearch
          local
          query={query}
          onQuery={setQuery}
          shown={group.length}
          total={all.length}
        />
        <DirectoryInfo slug={slug} />
      </div>
      {records.length > 0 && (
        <details
          className="record-matches ui"
          key={query.trim() ? "search" : "all"}
          open={query.trim() ? true : undefined}
        >
          <summary>
            {ui("También en los documentos de este país", "Also in this country’s records")} (
            {records.length})
          </summary>
          {records.map((r) => (
            <SmartLink key={r.url + String(r.title)} l={r.entry}>
              {r.year === "s. f." ? ui("s. f.", "n.d.") : r.year} · {t(r.title)} →
            </SmartLink>
          ))}
        </details>
      )}
      {group.length ? (
        <ProfileGrid profiles={group} />
      ) : (
        <p className="deck">
          {ui(
            "No hay fichas del siglo XXI que coincidan en este país.",
            "No matching 21st-century entries in this country.",
          )}
        </p>
      )}
      <Link to="/siglo-xxi" className="action mt-8">
        {ui("Explorar los diez países", "Explore all ten countries")} →
      </Link>
    </section>
  );
}
