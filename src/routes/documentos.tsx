import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Search, Copy, Check } from "lucide-react";
import { givenNameFilter } from "@/lib/profiles";
import { useLang } from "@/lib/i18n";
import { SourceNotes } from "@/components/archive/SourceNotes";
import {
  documents,
  artwork,
  COUNTRIES,
  isCountry,
  slugFromSpanishName,
  countryName,
  imageUrl,
} from "@/data";
import { SmartLink } from "@/components/archive/SmartLink";
import { useViewer } from "@/components/archive/viewer-context";
export const Route = createFileRoute("/documentos")({
  validateSearch: (
    raw: Record<string, unknown>,
  ): { country?: string | undefined; q?: string | undefined } => ({
    country:
      typeof raw["country"] === "string" && isCountry(raw["country"]) ? raw["country"] : undefined,
    q: typeof raw["q"] === "string" ? raw["q"] : undefined,
  }),
  component: Documents,
});
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function Documents() {
  const { ui, t } = useLang();
  const { country, q = "" } = Route.useSearch(),
    navigate = Route.useNavigate();
  const { openImage } = useViewer();
  const [copied, mark] = useState("");
  const [manual, show] = useState("");
  const tokens = norm(q).split(" ");
  const acceptsName = givenNameFilter(q);
  const filtered = documents
    .filter((d) => {
      if (d.category[0] === "Siglo XXI" && !acceptsName(t(d.title), d.entry?.hash)) return false;
      const c = slugFromSpanishName(d.country);
      const text = norm(
        ["Villarino", d.year, d.country, c && countryName(c), d.title, d.category, d.cite].join(
          " ",
        ),
      );
      return (!country || c === country) && tokens.every((k) => text.includes(k));
    })
    .sort((a, b) => (parseInt(a.year) || 2100) - (parseInt(b.year) || 2100));
  function update(change: { q?: string | undefined; country?: string | undefined }) {
    void navigate({
      to: "/documentos",
      search: (prev) => ({ ...prev, ...change }),
      replace: true,
      resetScroll: false,
    });
  }
  return (
    <section className="wrap chapter">
      <Link to="/" className="action">
        <ArrowLeft aria-hidden size={18} />
        {ui("Volver al inicio", "Back to home")}
      </Link>
      <h1 className="head2">{ui("Documentos", "Documents")}</h1>
      <SourceNotes filtered={!country && norm(q) === "familysearch"} />
      <div className="filters ui">
        <label>
          <Search size={21} aria-hidden />
          <input
            type="search"
            aria-label={ui("Buscar documentos", "Search records")}
            placeholder={ui("Nombre, lugar o año…", "Name, place or year…")}
            value={q}
            onChange={(e) => update({ q: e.target.value || undefined })}
          />
        </label>
        <select
          value={country || ""}
          aria-label={ui("País", "Country")}
          onChange={(e) => update({ country: e.target.value || undefined })}
        >
          <option value="">{ui("Todos los países", "All countries")}</option>
          {COUNTRIES.map((c) => (
            <option value={c.slug} key={c.slug}>
              {t(c.name)}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-count ui">
        <span role="status">
          {filtered.length} / {documents.length} {ui("fuentes", "sources")}
        </span>
        {(q || country) && (
          <button onClick={() => update({ q: undefined, country: undefined })}>
            {ui("Borrar filtros", "Clear filters")} ×
          </button>
        )}
      </div>
      {!filtered.length && (
        <p>
          {ui(
            "No hay coincidencias. Prueba con otro lugar o año.",
            "No matches. Try another place or year.",
          )}
        </p>
      )}
      {filtered.map((r, i) => {
        const year = r.year === "s. f." ? ui("s. f.", "n.d.") : r.year;
        const slug = slugFromSpanishName(r.country),
          img = r.image,
          plate = img && artwork[img],
          ref = [t(r.title), "(" + year + ")", t(r.cite), r.url].join(" · ");
        const target =
          r.entry?.to === "siglo" ? { ...r.entry, hash: r.entry.hash ?? "xxi-" + slug } : r.entry;
        return (
          <article className="document" key={r.url + i}>
            <div>
              <div className="year">{year}</div>
              <div className="eyebrow">{slug ? t(countryName(slug)) : r.country}</div>
            </div>
            <div>
              <div className="meta">{t(r.category)}</div>
              <h2>
                <SmartLink l={target}>{t(r.title)} →</SmartLink>
              </h2>
              <p>{t(r.cite)}</p>
              <div className="refs">
                <SmartLink l={{ url: r.url }}>
                  {r.url.includes("familysearch.org/")
                    ? ui("Ver en FamilySearch", "View on FamilySearch")
                    : ui("Abrir fuente", "Open source")}
                </SmartLink>
                <button
                  className="copy"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(ref);
                      mark(ref);
                      setTimeout(() => mark(""), 2300);
                    } catch {
                      show(ref);
                    }
                  }}
                >
                  {copied === ref ? (
                    <>
                      <Check size={16} />
                      {ui("Referencia copiada", "Copied")}
                    </>
                  ) : (
                    <>
                      <Copy size={15} />
                      {ui("Copiar cita", "Copy citation")}
                    </>
                  )}
                </button>
              </div>
              {manual === ref && (
                <textarea
                  readOnly
                  onFocus={(e) => e.target.select()}
                  aria-label={ui("Cita", "Citation")}
                  value={ref}
                />
              )}
            </div>
            {plate && img && (
              <button
                className="thumb"
                aria-label={ui("Ampliar", "Enlarge") + " " + t(plate.title)}
                onClick={() => openImage(img)}
              >
                <img src={imageUrl(plate.imgs[0]!)} loading="lazy" alt={t(plate.title)} />
              </button>
            )}
          </article>
        );
      })}
    </section>
  );
}
