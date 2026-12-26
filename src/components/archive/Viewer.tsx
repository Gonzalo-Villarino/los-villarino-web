import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { artwork, imageSizes, imageUrl, people, documents, home } from "@/data";
import type { Artwork } from "@/data/types";
import { useLang } from "@/lib/i18n";
import { SmartLink } from "./SmartLink";

import { ViewerContext, useViewer } from "./viewer-context";

type Open =
  | { kind: "image"; key: string; slide?: Artwork | undefined }
  | { kind: "person"; key: string }
  | null;
/** One shared, keyboard-accessible viewer for record images and family-tree notes. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open>(null);
  const [zoom, setZoom] = useState(false);
  const { t, ui } = useLang();
  const openImage = useCallback((key: string, slide?: Artwork) => {
    setZoom(false);
    setOpen({ kind: "image", key, slide });
  }, []);
  const openPerson = useCallback((key: string) => setOpen({ kind: "person", key }), []);
  const value = useMemo(() => ({ openImage, openPerson }), [openImage, openPerson]);

  const art = open?.kind === "image" ? (open.slide ?? artwork[open.key]) : undefined;
  const row = open?.kind === "image" ? documents.find((d) => d.image === open.key) : undefined;
  const early = row && home.records.find((r) => r.image === row.image);
  const locative =
    row?.image === "campo" || row?.image === "rocas" || row?.image === "lago-villarino";
  const person = open?.kind === "person" ? people[open.key] : undefined;

  return (
    <ViewerContext.Provider value={value}>
      {children}
      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/75 backdrop-blur-sm data-[state=open]:animate-[fade_.25s_ease]" />
          <Dialog.Content
            data-testid="viewer"
            className="fixed inset-x-0 bottom-0 top-auto z-50 mx-auto flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden rounded-t-xl bg-background shadow-2xl outline-hidden data-[state=open]:animate-[rise_.3s_ease] sm:inset-0 sm:m-auto sm:h-fit sm:w-[calc(100%-3rem)] sm:rounded-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4 sm:px-8">
              <Dialog.Title className="display text-2xl sm:text-3xl">
                {art ? t(art.title) : person ? t(person.who) : ""}
              </Dialog.Title>
              <Dialog.Close className="ui tap -mr-2 inline-flex shrink-0 items-center justify-center rounded-full px-3 text-sm font-semibold text-teal hover:bg-teal-soft">
                {ui("Cerrar", "Close")}
              </Dialog.Close>
            </div>
            <div className="overflow-y-auto px-5 py-6 sm:px-8">
              {art && (
                <>
                  <div
                    className={`rounded-md border border-rule bg-paper p-3 sm:p-5 ${zoom ? "overflow-auto" : ""}`}
                    style={zoom ? { maxHeight: "60svh" } : undefined}
                  >
                    {art.imgs.map((file) => {
                      const size = imageSizes[file];
                      return (
                        <img
                          key={file}
                          src={imageUrl(file)}
                          referrerPolicy="no-referrer"
                          alt={t(art.title)}
                          width={size?.[0]}
                          height={size?.[1]}
                          className={
                            zoom
                              ? "block h-auto max-w-none"
                              : "mx-auto block h-auto max-h-[58svh] w-auto max-w-full"
                          }
                          style={
                            zoom
                              ? { width: `${Math.max((size?.[0] ?? 800) * 1.6, 900)}px` }
                              : undefined
                          }
                        />
                      );
                    })}
                  </div>
                  {row && (
                    <div className="plate-context">
                      <div className="eyebrow">
                        {row.year} ·{" "}
                        {early?.label
                          ? t(early.label)
                          : locative
                            ? ui("Lugar", "Place")
                            : ui("Persona", "Person")}{" "}
                        · {t(row.category)}
                      </div>
                      <p>{t(row.cite)}</p>
                      {early?.note && <p>{t(early.note)}</p>}
                      {row.url !== art.url && (
                        <SmartLink l={{ url: row.url }} className="src-link">
                          {ui("Fuente del registro", "Record source")}
                        </SmartLink>
                      )}
                    </div>
                  )}
                  <Dialog.Description asChild>
                    <p
                      className="ui mt-5 max-w-[70ch] text-sm leading-relaxed text-muted-foreground [&_a]:text-teal [&_a]:underline"
                      dangerouslySetInnerHTML={{ __html: t(art.note) }}
                    />
                  </Dialog.Description>
                  <div className="mt-3 flex flex-wrap items-center gap-x-6">
                    <a
                      className="src-link"
                      href={art.url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {ui("Consultar fuente", "View source")}{" "}
                      <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                    <button
                      type="button"
                      className="src-link"
                      aria-pressed={zoom}
                      onClick={() => setZoom((z) => !z)}
                    >
                      {zoom ? ui("Ajustar imagen", "Fit image") : ui("Ampliar imagen", "Zoom in")}
                    </button>
                  </div>
                </>
              )}
              {person && (
                <>
                  <p className="eyebrow">{t(person.where)}</p>
                  <Dialog.Description asChild>
                    <div>
                      <p className="display mt-3 text-xl italic">{t(person.rel)}</p>
                      <p className="mt-4 max-w-[62ch]">{t(person.note)}</p>
                    </div>
                  </Dialog.Description>
                  <div className="refs" onClick={() => setOpen(null)}>
                    {person.sources.map((s, i) => (
                      <SmartLink key={i} l={s.l}>
                        {t(s.label)}
                      </SmartLink>
                    ))}
                  </div>
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </ViewerContext.Provider>
  );
}

/** A record image shown on a paper plate; opens the viewer with its citation. */
export function Plate({
  artKey,
  className = "",
  caption = false,
  eager = false,
}: {
  artKey: string;
  className?: string;
  caption?: boolean;
  eager?: boolean;
}) {
  const { openImage } = useViewer();
  const { t, ui } = useLang();
  const art = artwork[artKey];
  if (!art) return null;
  const title = t(art.title);
  return (
    <button
      type="button"
      onClick={() => openImage(artKey)}
      aria-label={`${ui("Ampliar imagen", "Enlarge image")}. ${title}`}
      className={`group block w-full min-h-[44px] rounded-md border border-rule bg-paper p-2.5 text-left shadow-(--shadow-plate) transition duration-300 hover:-translate-y-0.5 hover:border-teal sm:p-3 ${className}`}
    >
      {art.imgs.map((file) => {
        const size = imageSizes[file];
        return (
          <img
            key={file}
            src={imageUrl(file)}
            alt={title}
            width={size?.[0]}
            height={size?.[1]}
            loading={eager ? "eager" : "lazy"}
            className="block h-auto w-full"
          />
        );
      })}
      <span className="ui mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="truncate">{caption ? title : ""}</span>
        <span className="shrink-0 font-semibold text-teal group-hover:underline">
          {ui("Ampliar y ver cita", "Enlarge and see citation")}
        </span>
      </span>
    </button>
  );
}
