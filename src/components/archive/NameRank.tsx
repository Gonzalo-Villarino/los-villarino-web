import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { firstNames, normalize, ranked } from "@/lib/nameRanking";
import { Link } from "@tanstack/react-router";
import { profilesByName } from "@/lib/profiles";
import { Flag } from "./Atlas";
import { ArrowRight, Search } from "lucide-react";

export function NameRank() {
  const { ui, t } = useLang();
  const [query, set] = useState("");
  const [page, change] = useState(0);
  const input = normalize(query);
  const profiles = profilesByName(query);
  const [expanded, expand] = useState(false);
  const found = firstNames.find((x) => x.key === input);
  const matches = found
    ? [found]
    : input
      ? firstNames.filter((x) => x.key.startsWith(input))
      : firstNames;
  const per = 8;
  const pages = Math.ceil(matches.length / per);
  const show = (val: string) => {
    set(val);
    change(0);
    expand(false);
  };
  return (
    <section id="nombres" className="chapter name-finder">
      <div className="wrap">
        <div className="eyebrow">{ui("Nombres y personas", "Names and people")}</div>
        <h2 className="head2">
          {ui("¿Qué nombre se repite más?", "Which first name comes up most?")}
        </h2>
        <div className="rank-grid">
          <div>
            <p className="deck">
              {ui(
                "Maria Villarino encabeza esta lista con 51 menciones. Le siguen John con 40 y Jose con 27. El buscador también incluye las fichas del siglo XXI de los diez países.",
                "Maria Villarino tops this list with 51 mentions. John comes next with 40 and Jose with 27. The search also includes 21st-century profiles from all ten countries.",
              )}
            </p>
            <div className="name-input ui">
              <label htmlFor="given-name">{ui("Buscar un nombre", "Search for a name")}</label>
              <div>
                <Search size={19} aria-hidden />
                <input
                  id="given-name"
                  type="search"
                  autoComplete="off"
                  placeholder={ui("Ej. Javiera Villarino", "Try Javiera Villarino")}
                  value={query}
                  onChange={(e) => show(e.target.value)}
                />
              </div>
              <div className="quick">
                {["Gonzalo", "Hernán", "Javiera", "María", "Juan", ""].map((x) => (
                  <button key={x} onClick={() => show(x)} aria-pressed={normalize(x) === input}>
                    {x || ui("Todos", "All")}
                  </button>
                ))}
              </div>
              <p role="status" aria-atomic="true">
                {profiles.length > 0 && (
                  <>
                    <b>
                      {profiles.length === 1
                        ? ui("1 ficha del archivo", "1 archive profile")
                        : ui(
                            profiles.length + " fichas del archivo",
                            profiles.length + " archive profiles",
                          )}
                    </b>
                    {" · "}
                  </>
                )}
                {matches.length > 0 && "NamesDir · "}
                {found ? (
                  <>
                    <b>{found.name} Villarino</b> ·{" "}
                    {found.count
                      ? ui(found.count + " menciones", found.count + " mentions")
                      : ui("Sin cifra publicada", "No count given")}{" "}
                    {found.rank && ui("· puesto " + found.rank, "· rank " + found.rank)}
                    {found.tied && found.rank && ui(" (empate)", " (tie)")}
                  </>
                ) : input && !matches.length ? (
                  profiles.length > 0 ? (
                    ui("Sin entrada en esta lista de NamesDir", "No entry in this NamesDir list")
                  ) : (
                    ui("Sin coincidencias", "No matches")
                  )
                ) : (
                  ui(matches.length + " nombres", matches.length + " names")
                )}
              </p>
            </div>
            <p className="rank-method ui">
              {ui(
                "Las cifras proceden de un directorio, sin fecha de referencia ni controles de duplicados publicados. No son un censo mundial ni un recuento de personas únicas. La lista puede estar incompleta. Los nombres conservan la grafía de la fuente.",
                "The directory gives no reference date or method for removing duplicates. These figures are neither a world census nor a count of unique people. The list may be incomplete. Names retain the source spelling.",
              )}
            </p>
            <div className="refs">
              <a href="https://namesdir.com/S_Villarino" target="_blank" rel="noreferrer">
                {ui("Consultar NamesDir", "View NamesDir")} ↗
              </a>
            </div>
          </div>
          <div className="rank-results ui">
            {profiles.length > 0 && (
              <section className="profile-hits" aria-labelledby="profile-hits-title">
                <h3 className="eyebrow" id="profile-hits-title">
                  {ui("Fichas del siglo XXI", "21st-century profiles")} · {profiles.length}
                </h3>
                {profiles.slice(0, expanded ? profiles.length : 5).map(({ slug, profile: p }) => (
                  <Link key={p.id} to="/paises/$slug" params={{ slug }} hash={p.id}>
                    <Flag slug={slug} />
                    <span>
                      <strong>{t(p.name)}</strong>
                      <span>{t(p.over)}</span>
                    </span>
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                ))}
                {profiles.length > 5 && (
                  <button type="button" aria-expanded={expanded} onClick={() => expand(!expanded)}>
                    {expanded
                      ? ui("Ver menos", "Show less")
                      : ui("Ver todas las fichas", "Show all profiles")}
                  </button>
                )}
              </section>
            )}
            {!profiles.length && !matches.length && (
              <p className="rank-board">
                {ui(
                  "No hay coincidencias en las fichas ni en la lista de nombres. Una búsqueda más corta puede dar otros resultados.",
                  "No matches in the profiles or the first name list. A shorter search may bring up more results.",
                )}
              </p>
            )}
            {matches.length > 0 && (
              <div className="rank-board">
                <h3 className="eyebrow">{ui("Menciones en NamesDir", "NamesDir mentions")}</h3>
                <div className="rank-row rank-head">
                  <span>{ui("Puesto", "Rank")}</span>
                  <span>{ui("Nombre", "Name")}</span>
                  <span>{ui("Menciones", "Mentions")}</span>
                </div>
                {matches.slice(page * per, (page + 1) * per).map((x) => (
                  <div className="rank-row" key={x.name}>
                    <b>{x.rank ?? "—"}</b>
                    <span>{x.name} Villarino</span>
                    <b>{x.count ?? "—"}</b>
                  </div>
                ))}
                {pages > 1 && (
                  <div className="paging">
                    <button disabled={page === 0} onClick={() => change(page - 1)}>
                      {ui("Anterior", "Previous")}
                    </button>
                    <span>
                      {page + 1} / {pages}
                    </span>
                    <button disabled={page + 1 === pages} onClick={() => change(page + 1)}>
                      {ui("Siguiente", "Next")}
                    </button>
                  </div>
                )}
                <p className="rank-method">
                  {ui(
                    "Los empates comparten puesto. De las " +
                      firstNames.length +
                      " entradas, " +
                      ranked +
                      " tienen cifra. El guion indica que la fuente no publica una cantidad y el nombre queda sin clasificar.",
                    "Ties share a rank. Of the " +
                      firstNames.length +
                      " entries, " +
                      ranked +
                      " have a count. A dash means the directory gives no count and the name is unranked.",
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
