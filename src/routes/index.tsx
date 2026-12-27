import { PlaceStories } from "@/components/archive/PlaceStories";
import { Readers } from "@/components/archive/Readers";
import { NameRank } from "@/components/archive/NameRank";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { RoutesMap, Numbers, Highlights } from "@/components/archive/Atlas";
import {
  Hero,
  Earliest,
  CountryShortcuts,
  Discovery,
  Contribute,
} from "@/components/archive/Explore";
import { home } from "@/data";
import { gallery } from "@/data/gallery";
import { Rich } from "@/components/archive/Rich";
import { useLang } from "@/lib/i18n";
import { SourceNotes } from "@/components/archive/SourceNotes";
export const Route = createFileRoute("/")({
  validateSearch: (raw: Record<string, unknown>): { slide?: number } => {
    const slide = Number(raw["slide"]);
    return { slide: Number.isInteger(slide) && slide >= 1 && slide <= gallery.length ? slide : 1 };
  },
  component: Index,
});
function Index() {
  const { slide = 1 } = Route.useSearch();
  const { t } = useLang();
  const go = useNavigate();
  useEffect(() => {
    function legacy() {
      const hash = location.hash.slice(1);
      if (["adn", "linea", "milenio", "marcadores", "ciencia", "csv", "por-que-y"].includes(hash))
        void go({ to: "/ciencia", hash, replace: true });
      if (hash === "siglo" || hash.startsWith("xxi-"))
        void go({ to: "/siglo-xxi", hash, replace: true });
      if (hash === "apellido") void go({ to: "/paises", hash, replace: true });
    }
    legacy();
    window.addEventListener("hashchange", legacy);
    return () => window.removeEventListener("hashchange", legacy);
  }, [go]);
  return (
    <>
      <Hero />
      <CountryShortcuts />
      <Highlights />
      <PlaceStories key={slide} initialSlide={slide} />
      <RoutesMap />
      <Earliest />
      <Numbers />
      <NameRank />
      <Contribute />
      <Discovery />
      <Readers />
      <div id="fuentes" className="wrap chapter arch">
        <h2 className="head2">{t(home.sources.h2)}</h2>
        <SourceNotes />
        <Rich nodes={home.sources.items} />
      </div>
    </>
  );
}
