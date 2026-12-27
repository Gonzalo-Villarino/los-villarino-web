import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUp, Github, House } from "lucide-react";
import { useEffect, useState } from "react";
import { editor } from "@/data/editor";
import { LANG_STORAGE_KEY, useLang } from "@/lib/i18n";

const NAV = [
  { to: "/paises", es: "Países", en: "Countries" },
  { to: "/documentos", es: "Documentos", en: "Documents" },
  { to: "/siglo-xxi", es: "Siglo XXI", en: "21st century" },
  { to: "/ciencia", es: "Ciencia", en: "Science" },
  { to: "/estadisticas", es: "Estadísticas", en: "Statistics" },
  { to: "/", hash: "sugerir", es: "Sugiere un Villarino", en: "Suggest a Villarino" },
] as const;

function navTarget(item: (typeof NAV)[number]) {
  const anchored = "hash" in item;
  return {
    to: item.to,
    ...(anchored ? { hash: item.hash } : {}),
    activeOptions: { includeSearch: false, exact: anchored, includeHash: anchored },
  };
}

function remember(lang: "es" | "en") {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* private mode: the URL still carries the language */
  }
}

function LangSwitch() {
  const { lang } = useLang();
  const [mounted, setMounted] = useState(false);
  const fragment = useLocation({ select: (location) => location.hash });
  useEffect(() => setMounted(true), []);
  const base =
    "ui tap inline-flex items-center justify-center rounded-full px-2.5 text-sm font-semibold transition-colors";
  const on = "text-navy underline decoration-persimmon decoration-2 underline-offset-[6px]";
  const off = "text-muted-foreground hover:text-teal";
  return (
    <div role="group" aria-label="Idioma / Language" className="flex items-center">
      <Link
        to="."
        search={(prev) => ({ ...prev, lang: undefined })}
        hash={mounted ? fragment : ""}
        replace
        resetScroll={false}
        onClick={() => remember("es")}
        activeOptions={{ exact: true, explicitUndefined: true }}
        aria-current={lang === "es" ? "true" : undefined}
        aria-label="Español"
        lang="es"
        className={`${base} ${lang === "es" ? on : off}`}
      >
        ES
      </Link>
      <span aria-hidden="true" className="text-rule">
        /
      </span>
      <Link
        to="."
        search={(prev) => ({ ...prev, lang: "en" as const })}
        hash={mounted ? fragment : ""}
        replace
        resetScroll={false}
        onClick={() => remember("en")}
        aria-current={lang === "en" ? "true" : undefined}
        aria-label="English"
        lang="en"
        className={`${base} ${lang === "en" ? on : off}`}
      >
        EN
      </Link>
    </div>
  );
}

export function Header() {
  const { ui, lang } = useLang();
  const [open, setOpen] = useState(false);
  const pathname = useLocation({ select: (l) => l.pathname });
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-bar sticky top-0 z-40">
      <a
        href="#contenido"
        className="ui sr-only rounded-full bg-navy px-4 py-3 text-sm font-semibold text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50"
      >
        {ui("Saltar al contenido", "Skip to content")}
      </a>
      <div className="wrap flex min-h-14 items-center justify-between gap-2 sm:min-h-16">
        <Link
          to="/"
          className="home-link tap ui"
          onClick={() => setOpen(false)}
          title={ui("Volver a la página principal", "Back to the home page")}
          activeOptions={{ exact: true, includeSearch: false }}
        >
          <span className="home-label">
            <House size={19} strokeWidth={2} aria-hidden />
            {ui("Inicio", "Home")}
          </span>
          <span className="archive-brand">{ui("Archivo Villarino", "Villarino Archive")}</span>
        </Link>
        <nav aria-label={ui("Secciones", "Sections")} className="hidden min-[960px]:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link
                  {...navTarget(n)}
                  className="ui tap inline-flex items-center rounded-full whitespace-nowrap px-2.5 text-[0.9rem] xl:px-3.5 font-medium text-navy/80 transition-colors hover:text-teal data-[status=active]:text-navy data-[status=active]:underline data-[status=active]:decoration-persimmon data-[status=active]:decoration-2 data-[status=active]:underline-offset-[6px]"
                >
                  {lang === "en" ? n.en : n.es}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <LangSwitch />
          <button
            type="button"
            className="ui tap -mr-2 inline-flex items-center justify-center rounded-full px-3 text-sm font-semibold min-[960px]:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? ui("Cerrar", "Close") : ui("Menú", "Menu")}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="menu-movil"
          aria-label={ui("Secciones", "Sections")}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-rule/70 bg-background min-[960px]:hidden"
        >
          <ul className="wrap py-3">
            {NAV.map((n) => (
              <li key={n.to} className="border-b border-rule/60 last:border-0">
                <Link
                  {...navTarget(n)}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[56px] items-center justify-between font-display text-2xl data-[status=active]:text-teal"
                >
                  {lang === "en" ? n.en : n.es}
                  <span aria-hidden="true" className="ui text-base text-teal">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { ui, lang } = useLang();
  return (
    <footer id="gonzalo" className="mt-24 border-t border-navy bg-background sm:mt-32">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <p className="display text-4xl sm:text-5xl">
            {ui("Archivo Villarino", "Villarino Archive")}
          </p>
          <p className="mt-4 text-base">
            {ui("Historias de familias Villarino", "Stories of Villarino families")}.
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-5">
            <p className="text-base">
              {ui("Sitio creado por", "Site created by")}{" "}
              <a
                href={editor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet inline-flex min-h-[44px] items-center font-medium"
              >
                {editor.name}
              </a>
            </p>
            <a
              href="https://github.com/Gonzalo-Villarino/los-villarino-web"
              target="_blank"
              rel="noopener noreferrer"
              className="ui inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-teal underline-offset-4 hover:underline"
            >
              <Github size={16} aria-hidden="true" />
              {ui("Ver en GitHub", "View on GitHub")}
            </a>
            <Link
              to="/"
              hash="fuentes"
              activeOptions={{ exact: true, includeHash: true }}
              className="ui inline-flex min-h-[44px] items-center text-sm font-medium text-teal underline-offset-4 hover:underline"
            >
              {ui("Fuentes y privacidad", "Sources and privacy")}
            </Link>
          </div>
        </div>
        <nav aria-label={ui("Pie de página", "Footer")}>
          <ul className="ui flex flex-wrap gap-x-6 text-sm font-medium">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link {...navTarget(n)} className="tap inline-flex items-center hover:text-teal">
                  {lang === "en" ? n.en : n.es}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export function BackToTop() {
  const { ui } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      onClick={() => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
        document.getElementById("contenido")?.focus({ preventScroll: true });
      }}
      aria-label={ui("Volver arriba", "Back to top")}
      className="top-float ui fixed bottom-4 right-4 z-30 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-rule bg-background/85 px-4 text-sm font-semibold text-navy shadow-(--shadow-plate) backdrop-blur-md transition-colors hover:border-teal hover:text-teal sm:bottom-6 sm:right-6"
    >
      <ArrowUp size={19} aria-hidden />
      <span className="hidden sm:inline">{ui("Volver arriba", "Back to top")}</span>
    </button>
  );
}
