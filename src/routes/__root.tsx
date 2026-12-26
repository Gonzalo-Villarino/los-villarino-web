import { ReaderSignal } from "@/components/archive/Readers";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useNavigate,
  useRouterState,
  retainSearchParams,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { BackToTop, Footer, Header } from "@/components/site/Chrome";
import { ViewerProvider } from "@/components/archive/Viewer";
import { LANG_STORAGE_KEY, useLang } from "@/lib/i18n";
import { PAINTING_URL } from "@/data";

const archiveTitle = "Los Villarino · Archivo Villarino";
const archiveSummary =
  "Un apellido, muchas historias. Documentos y relatos de diez países, desde la Galicia medieval hasta hoy.";
const shareImage = PAINTING_URL;
const paintingCredit =
  "El puerto de Valparaíso, Johann Moritz Rugendas, 1844. Fotografía de Rodrigo Fernández, CC BY-SA 4.0.";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,0..100;1,9..144,300..600,0..100&family=Instrument+Sans:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap";

function NotFoundComponent() {
  const { ui } = useLang();
  return (
    <div className="wrap py-24 sm:py-32">
      <p className="eyebrow">404</p>
      <h1 className="display mt-4 text-6xl sm:text-8xl">
        {ui("Esta página no está en el archivo", "This page is not in the archive")}
      </h1>
      <Link
        to="/"
        className="ui mt-10 inline-flex min-h-[48px] items-center rounded-full bg-navy px-6 text-sm font-semibold text-background hover:bg-teal"
      >
        {ui("Volver al inicio", "Back to the start")}
      </Link>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // The language travels in the URL and is carried over by every in-app link.
  validateSearch: (search: Record<string, unknown>): { lang?: "en" | undefined } =>
    search["lang"] === "en" ? { lang: "en" } : {},
  search: { middlewares: [retainSearchParams(["lang"])] },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: archiveTitle },
      { name: "description", content: archiveSummary },
      { name: "author", content: "Gonzalo Hernan Villarino Pizarro, PhD" },
      { name: "theme-color", content: "#f5f5f7" },
      { property: "og:site_name", content: "Archivo Villarino" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: archiveTitle },
      { property: "og:description", content: archiveSummary },
      { property: "og:image", content: shareImage },
      { property: "og:image:alt", content: paintingCredit },
      { property: "og:image:width", content: "2600" },
      { property: "og:image:height", content: "2177" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: shareImage },
      { name: "twitter:image:alt", content: paintingCredit },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const en = useRouterState({
    select: (s) => /(?:^|[?&])lang=en(?:&|$)/.test(s.location.searchStr),
  });
  return (
    <html lang={en ? "en" : "es"}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { lang } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();

  // Client-side hash navigation doesn't move keyboard focus like a native anchor.
  // Keep the selected year visible even when a saved scroll position was for a different viewport.
  useEffect(() => {
    let frame = 0;
    function focusYear(hash: string) {
      cancelAnimationFrame(frame);
      if (!hash) return;
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(hash);
        if (!target?.matches(".timeline-record, .later a")) return;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: "instant" });
      });
    }
    focusYear(router.state.location.hash);
    const stop = router.subscribe("onRendered", ({ toLocation }) => focusYear(toLocation.hash));
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, [router]);

  // A returning reader who chose English keeps it, even on a link without ?lang=en.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (stored === "en" && lang !== "en") {
      void navigate({
        to: ".",
        search: (prev) => ({ ...prev, lang: "en" as const }),
        hash: true,
        replace: true,
        resetScroll: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ViewerProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <ReaderSignal />
          <main id="contenido" tabIndex={-1} className="flex-1 outline-hidden">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </main>
          <Footer />
        </div>
        <BackToTop />
      </ViewerProvider>
    </QueryClientProvider>
  );
}
