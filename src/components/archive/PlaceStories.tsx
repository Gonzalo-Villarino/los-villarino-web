import { RecordLink } from "./RecordLink";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Expand,
  Palette,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from "lucide-react";
import { gallery } from "@/data/gallery";
import { useEffect, useRef, useState } from "react";
import { artwork, countryName, imageSizes, imageUrl } from "@/data";
import { stops } from "@/data/place-stories";
import { useLang } from "@/lib/i18n";
import { Flag } from "./Atlas";
import { useViewer } from "./viewer-context";

export function PlaceStories({ initialSlide = 1 }: { initialSlide?: number }) {
  const { ui, t } = useLang();
  const { openImage } = useViewer();
  const [pattern, setPattern] = useState(0);
  const [index, setIndex] = useState(initialSlide - 1);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reading, setReading] = useState(false);
  const frame = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const finger = useRef<{ x: number; y: number } | null>(null);
  const selected = gallery[index]!;
  const file = selected.file;
  const art = selected.photo ? artwork[selected.photo] : undefined;
  const size = file ? imageSizes[file] : undefined;
  const alt = art ? t(art.title) : t(selected.name) + " · " + t(selected.caption);
  const rotating = playing && visible && !reading;

  function advance(step: number) {
    setIndex((i) => (i + step + gallery.length) % gallery.length);
  }

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const followMotion = () => setPlaying(!motion.matches);
    followMotion();
    motion.addEventListener("change", followMotion);
    let onScreen = false;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      update();
    });
    observer.observe(panel.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", followMotion);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    // Fetch just the next image while the current caption is being read.
    const nextFile = gallery[(index + 1) % gallery.length]!.file;
    if (nextFile) {
      const next = new Image();
      next.referrerPolicy = "no-referrer";
      next.src = imageUrl(nextFile);
    }
    // A cached image can finish before React attaches its load listener.
    const image = frame.current;
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(() => advance(1), 4000);
    };
    if (!image || image.complete) schedule();
    else image.addEventListener("load", schedule, { once: true });
    return () => {
      image?.removeEventListener("load", schedule);
      window.clearTimeout(timer);
    };
  }, [index, rotating, failed]);

  function enlarge() {
    if (!file) return;
    setPlaying(false);
    if (selected.photo) openImage(selected.photo);
    else
      openImage(file, {
        title: selected.name,
        note: [t(selected.line), t(selected.caption), t(selected.credit), selected.license?.name]
          .filter(Boolean)
          .join(" · "),
        url: selected.source,
        imgs: [file],
      });
  }
  const title = ui("Villarino en el mapa", "Villarino on the map");
  const letters = (word: string, start: number) => (
    <span className="place-word">
      {[...word].map((c, i) => {
        const n = i + start + pattern;
        return (
          <span
            className="place-letter"
            key={i}
            style={{
              color: [
                "var(--navy)",
                "var(--persimmon-ink)",
                "var(--teal)",
                "var(--violet-fact)",
                "var(--berry-fact)",
              ][n % 5],
              transform:
                "translateY(" +
                [0, -0.055, 0.025, -0.01, 0.04][n % 5] +
                "em) rotate(" +
                [-4, 4, -2, 3, -5, 0][n % 6] +
                "deg)",
              textTransform: i === 0 || [1, 4].includes(n % 7) ? "uppercase" : "lowercase",
            }}
          >
            {c}
          </span>
        );
      })}
    </span>
  );
  return (
    <section id="villarino-en-el-mapa" className="wrap place-stories" aria-labelledby="place-head">
      <p className="eyebrow mb-3 text-teal">
        {ui("Imágenes de diez países", "Images from ten countries")}
      </p>
      <div className="place-title">
        <h2 id="place-head" className="display">
          <span className="sr-only">{title}</span>
          <span className="lettering" aria-hidden="true">
            {letters("Villarino", 0)} <em>{ui("en el", "on the")}</em>{" "}
            {letters(ui("mapa", "map"), 9)}
          </span>
        </h2>
        <button type="button" className="ui" onClick={() => setPattern((i) => (i + 1) % 5)}>
          <Palette size={18} aria-hidden />
          {ui("Jugar con las letras", "Play with the letters")}
        </button>
      </div>
      <div className="place-content">
        <div
          className="place-choices ui"
          role="group"
          aria-label={ui("Elegir un lugar", "Choose a place")}
        >
          {stops.map((s) => (
            <button
              type="button"
              key={s.slug}
              aria-pressed={selected.photo === s.photo}
              aria-controls="place-view"
              aria-label={t(countryName(s.slug)) + " · " + t(s.name)}
              onClick={() => setIndex(gallery.findIndex((item) => item.photo === s.photo))}
            >
              <Flag slug={s.slug} />
              <span>
                <span className="eyebrow">{t(countryName(s.slug))}</span>
                <strong>{t(s.name)}</strong>
              </span>
              {selected.photo === s.photo && <Check size={19} strokeWidth={2.5} aria-hidden />}
            </button>
          ))}
        </div>
        <div
          className="place-view"
          id="place-view"
          ref={panel}
          role="group"
          aria-roledescription={ui("carrusel", "carousel")}
          aria-label={ui("Imágenes del archivo", "Archive images")}
        >
          <figure>
            <div
              className="place-stage"
              onTouchStart={(e) => {
                finger.current =
                  e.touches.length === 1
                    ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY }
                    : null;
              }}
              onTouchEnd={(e) => {
                if (finger.current === null) return;
                const delta = e.changedTouches[0]!.clientX - finger.current.x;
                const dy = e.changedTouches[0]!.clientY - finger.current.y;
                finger.current = null;
                if (Math.abs(delta) > Math.max(55, Math.abs(dy))) advance(delta < 0 ? 1 : -1);
              }}
            >
              {file === undefined ? (
                <RecordLink
                  id={selected.record}
                  url={selected.source}
                  slide
                  onReading={setReading}
                />
              ) : failed === file ? (
                <a
                  className="place-frame place-unavailable ui"
                  href={selected.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {ui("Ver la imagen en la fuente", "View image at source")} ↗
                </a>
              ) : (
                <button
                  type="button"
                  className="place-frame"
                  onFocus={() => setReading(true)}
                  onBlur={() => setReading(false)}
                  aria-label={ui("Ampliar imagen de ", "Enlarge image of ") + alt}
                  onClick={enlarge}
                >
                  <img
                    key={file}
                    className={selected.fit ? "full-plate" : undefined}
                    src={imageUrl(file)}
                    alt={alt}
                    referrerPolicy="no-referrer"
                    loading={visible ? "eager" : "lazy"}
                    decoding="async"
                    width={size?.[0]}
                    height={size?.[1]}
                    ref={frame}
                    onError={() => setFailed(file)}
                  />
                  <span aria-hidden="true">
                    <Expand size={17} />
                  </span>
                </button>
              )}
              <div className="slide-controls ui">
                <button
                  type="button"
                  onClick={() => advance(-1)}
                  aria-label={ui("Imagen anterior", "Previous image")}
                >
                  <ChevronLeft size={19} aria-hidden />
                </button>
                <span>
                  {index + 1} / {gallery.length}
                </span>
                <button
                  type="button"
                  onClick={() => advance(1)}
                  aria-label={ui("Imagen siguiente", "Next image")}
                >
                  <ChevronRight size={19} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((v) => !v)}
                  aria-label={
                    playing
                      ? ui("Pausar carrusel", "Pause carousel")
                      : ui("Reproducir carrusel", "Play carousel")
                  }
                >
                  {playing ? (
                    <Pause size={15} fill="currentColor" aria-hidden />
                  ) : (
                    <Play size={15} fill="currentColor" aria-hidden />
                  )}
                </button>
              </div>
            </div>
            <figcaption
              className="ui"
              onFocus={() => setReading(true)}
              onBlur={() => setReading(false)}
            >
              <Flag slug={selected.slug} /> {t(countryName(selected.slug))} · {t(selected.caption)}{" "}
              ·{" "}
              <a href={selected.source} rel="noreferrer" target="_blank">
                {t(selected.credit)}
              </a>
              {selected.license && (
                <>
                  {" "}
                  ·{" "}
                  <a href={selected.license.url} rel="noreferrer" target="_blank">
                    {selected.license.name}
                  </a>
                </>
              )}
            </figcaption>
          </figure>
          <div aria-live={rotating ? "off" : "polite"} aria-atomic="true">
            <h3 className="display">{t(selected.name)}</h3>
            <p className="place-line">{t(selected.line)}</p>
          </div>
          <Link
            className="place-story ui"
            to="/paises/$slug"
            params={{ slug: selected.slug }}
            hash={selected.hash}
            onFocus={() => setReading(true)}
            onBlur={() => setReading(false)}
          >
            {ui("Ver historia y fuentes", "View story and sources")}{" "}
            <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </div>
      <p className="reading-note">
        {ui(
          "Cada historia lleva a sus fuentes. El nombre de un lugar no demuestra el origen de una familia.",
          "Each story links to its sources. A place name alone cannot establish a family’s origins.",
        )}
      </p>
    </section>
  );
}
