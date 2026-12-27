import { RecordLink } from "./RecordLink";
import { Fragment, createElement, useState, type ReactNode } from "react";
import type { RElem, RNode } from "@/data/types";
import { useLang } from "@/lib/i18n";
import { SmartLink } from "./SmartLink";
import { Plate } from "./Viewer";
import { useViewer } from "./viewer-context";

const TAGS = new Set([
  "div",
  "section",
  "article",
  "aside",
  "figure",
  "figcaption",
  "h2",
  "h3",
  "h4",
  "p",
  "span",
  "b",
  "strong",
  "em",
  "i",
  "small",
  "blockquote",
  "details",
  "summary",
  "ol",
  "ul",
  "li",
  "br",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "caption",
  "label",
]);

export type Override = (
  el: RElem,
  render: (n: RNode, i: number) => ReactNode,
) => ReactNode | undefined;

/** Recolours the source's Iberia map to this site's palette. */
function themeSvg(html: string) {
  return html
    .replaceAll("#1d4944", "#132E44")
    .replaceAll("#e9dbc0", "#F1EDE2")
    .replaceAll("#9eb7a1", "#CFE3DE")
    .replaceAll("#586e61", "#8FA3A0")
    .replaceAll("#9b421f", "#E2582B")
    .replaceAll("#265f6c", "#00695C")
    .replaceAll("#795235", "#132E44")
    .replaceAll("#193d34", "#132E44");
}

/**
 * Renders a chapter exactly as written in the source archive (both languages),
 * restyled by the `.arch` rules in styles.css. Nothing here adds content.
 */
export function Rich({ nodes, override }: { nodes: RNode[]; override?: Override }) {
  const { t, en } = useLang();
  const { openPerson } = useViewer();
  const [filter, setFilter] = useState("all");

  const render = (n: RNode, i: number): ReactNode => {
    if (typeof n === "string" || Array.isArray(n)) return t(n);
    const custom = override?.(n, render);
    if (custom !== undefined) return <Fragment key={i}>{custom}</Fragment>;
    const kids = (
      ["tr", "thead", "tbody", "table"].includes(n.g)
        ? n.k?.filter((child) => typeof child !== "string" || child.trim().length)
        : n.k
    )?.map(render);
    const cls = n.c ? { className: n.c } : {};
    const id = n.id ? { id: n.id } : {};
    switch (n.g) {
      case "label":
        return (
          <label key={i} htmlFor="interval">
            {kids}
          </label>
        );
      case "a":
        return (
          <SmartLink key={i} l={n.l}>
            {kids}
          </SmartLink>
        );
      case "record":
        return (n.key === "merced1789" || n.key === "naga1928") && n.l?.url ? (
          <RecordLink key={i} id={n.key} url={n.l.url} />
        ) : null;
      case "picture":
        return n.key ? <Plate key={i} artKey={n.key} /> : null;
      case "node":
        return (
          <button
            key={i}
            type="button"
            className={n.c ?? "node"}
            onClick={() => n.key && openPerson(n.key)}
          >
            {kids}
          </button>
        );
      case "button":
        if (n.filter) {
          const f = n.filter;
          return (
            <button key={i} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {kids}
            </button>
          );
        }
        return null;
      case "svg": {
        let html = themeSvg(n.html ?? "");
        if (en) for (const pair of n.tr ?? []) html = html.replaceAll(pair[0] ?? "", pair[1] ?? "");
        return <div key={i} className="svgbox" dangerouslySetInnerHTML={{ __html: html }} />;
      }
      case "table":
        return (
          <div
            key={i}
            className="tablescroll"
            tabIndex={0}
            role="region"
            aria-label={en ? "Table" : "Tabla"}
          >
            <table {...cls}>{kids}</table>
          </div>
        );
      case "th":
        return (
          <th
            key={i}
            {...(n.scope === "row" ? { scope: "row" as const } : { scope: "col" as const })}
          >
            {kids}
          </th>
        );
      case "br":
        return <br key={i} />;
      default: {
        if (!TAGS.has(n.g)) return null;
        const hidden = n.kind && filter !== "all" && n.kind !== filter ? { hidden: true } : {};
        return createElement(n.g, { key: i, ...cls, ...id, ...hidden }, kids);
      }
    }
  };
  return <>{nodes.map(render)}</>;
}
