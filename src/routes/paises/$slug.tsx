import { profilesFor } from "@/lib/profiles";
import { CountryDirectory } from "@/components/archive/Profiles";
import { Heraldry } from "@/components/archive/Heraldry";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { isCountry, COUNTRIES, countryName, home } from "@/data";
import { ArrowLeft } from "lucide-react";
import { countryData } from "@/data/countries";
import { useLang } from "@/lib/i18n";
import { Rich, type Override } from "@/components/archive/Rich";
export const Route = createFileRoute("/paises/$slug")({
  component: Country,
  loader: ({ params }) => {
    if (!isCountry(params.slug)) throw notFound();
    return params.slug;
  },
});
function Country() {
  const slug = Route.useLoaderData(),
    { t, ui } = useLang();
  const page = countryData[slug];
  const timelineRecord: Override = (el, render) => {
    if (el.g !== "article" || el.c !== "archiveitem" || !el.id) return;
    const date = home.timeline.find(({ l }) => l.slug === slug && l.hash === el.id);
    if (!date || !el.k) return;
    const [year, ...content] = el.k;
    if (!year) return;
    return (
      <article id={el.id} className="archiveitem timeline-record" tabIndex={-1}>
        <div className="record-date">
          {render(year, 0)}
          <Link
            to="/"
            hash={"fecha-" + date.year}
            aria-label={ui("Cronología", "Timeline") + " · " + date.year}
          >
            <ArrowLeft aria-hidden size={17} />
            {ui("Cronología", "Timeline")}
          </Link>
        </div>
        {content.map(render)}
      </article>
    );
  };
  return (
    <div className="wrap chapter" key={slug}>
      <Link to="/paises" className="eyebrow">
        ← {ui("Países", "Countries")}
      </Link>
      <h1 className="head2">{t(page.h1)}</h1>
      <nav className="subnav" aria-label={ui("Países", "Countries")}>
        {COUNTRIES.map((c) => (
          <Link
            key={c.slug}
            to="/paises/$slug"
            params={{ slug: c.slug }}
            activeProps={{ "aria-current": "page" }}
          >
            {t(c.name)}
          </Link>
        ))}
      </nav>
      <div className="local-links ui">
        <a className="action solid" href="#personas">
          {ui("Directorio del siglo XXI", "21st-century directory")} · {profilesFor(slug).length} ↓
        </a>
        <a className="action" href="#fichas">
          {ui("Historia y documentos", "History and records")} ↓
        </a>
        <a
          className="local-suggest"
          href="#contribuir"
          onClick={() => {
            const box = document.querySelector<HTMLDetailsElement>("#contribuir details");
            if (box) box.open = true;
          }}
        >
          {ui("Sugerir un nombre", "Suggest a name")} +
        </a>
      </div>
      {slug === "espana" && <Heraldry />}
      <div className="arch">
        <Rich nodes={page.blocks} override={timelineRecord} />
      </div>
      <CountryDirectory slug={slug} />
      <Link className="action solid mt-12" to="/documentos" search={{ country: slug }}>
        {ui("Fuentes", "Sources")} · {t(countryName(slug))} →
      </Link>
    </div>
  );
}
