import { profilesFor } from "@/lib/profiles";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Flag } from "@/components/archive/Atlas";
import { home, COUNTRIES } from "@/data";
import { useLang } from "@/lib/i18n";
import {
  DirectoryInfo,
  PeopleSearch,
  PhilippinesScope,
  ProfileGrid,
  Suggest,
} from "@/components/archive/Profiles";
export const Route = createFileRoute("/siglo-xxi")({ component: People });
function People() {
  const { t, ui } = useLang();
  const [query, setQuery] = useState("");
  const groups = COUNTRIES.map((c) => ({ ...c, people: profilesFor(c.slug, query) })).filter(
    (c) => c.people.length > 0,
  );
  const count = groups.reduce((n, c) => n + c.people.length, 0);
  return (
    <div id="siglo" className="wrap chapter">
      <div className="eyebrow">{t(home.siglo.over)}</div>
      <h1 className="head2">{t(home.siglo.h2)}</h1>
      <p className="deck">{t(home.siglo_lead)}</p>
      <div className="directory-top">
        <PeopleSearch
          query={query}
          onQuery={setQuery}
          shown={count}
          total={home.siglo.profiles.length}
        />
        <DirectoryInfo />
      </div>
      {groups.length ? (
        <nav className="country-picks ui" aria-label={ui("Ir a un país", "Jump to a country")}>
          {groups.map(({ slug, name, people }) => (
            <a key={slug} href={"#perfil-" + slug}>
              <Flag slug={slug} />
              {t(name)}{" "}
              <span>
                {people.length}{" "}
                {people.length === 1 ? ui("ficha", "entry") : ui("fichas", "entries")}
              </span>
            </a>
          ))}
        </nav>
      ) : (
        <p className="deck">
          {ui(
            "No hay coincidencias. Se puede probar con un solo nombre o sugerir una nueva ficha.",
            "No matches. Try just a first name or suggest a new entry.",
          )}
        </p>
      )}
      {groups.map(({ slug, name, people }) => (
        <section key={slug} id={"perfil-" + slug} className="people-country">
          <h2 className="display">
            <Link to="/paises/$slug" params={{ slug }} hash="personas">
              <Flag slug={slug} />
              {t(name)} <span aria-hidden>↗</span>
            </Link>
          </h2>
          {slug === "filipinas" && (
            <div className="directory-info mt-4">
              <PhilippinesScope />
            </div>
          )}
          <ProfileGrid profiles={people} />
          <Suggest slug={slug} />
        </section>
      ))}
    </div>
  );
}
