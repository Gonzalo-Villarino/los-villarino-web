import { useEffect, useRef, useState } from "react";
import type { Selection } from "plotly.js-basic-dist-min";
import charts from "@/data/ggplot-2014-v1.json";
import { countryName } from "@/data";
import { type Surname, type Place } from "@/data/surnames";
import { ink, places, placeCodes } from "@/lib/statistics";
import { type Comparison, comparisonInk, method } from "@/lib/surnameLookup";
import { useLang } from "@/lib/i18n";

type Options = {
  active?: Surname[];
  comparison?: Comparison;
  log: boolean;
  bars: boolean;
  select?: (p: Place) => void;
};

// Only load Plotly in the browser. Keep the HTML controls and data table usable independently.
export function InteractiveGgplot({ active, log, bars, select, comparison }: Options) {
  const { en, ui } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [layout, setLayout] = useState<"compact" | "codes" | "full">();
  useEffect(() => {
    const node = ref.current;
    if (!node || !comparison || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry!.contentRect.width;
      setLayout(width < 500 ? "compact" : width < 1020 ? "codes" : "full");
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [comparison]);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let stale = false;
    const compact = comparison && layout ? layout === "compact" : node.clientWidth < 500;
    const showNames = layout === "full";
    let release: (() => void) | undefined;
    const format = new Intl.NumberFormat(en ? "en-US" : "es-CL").format;
    const axis = comparison ? comparison.rows.map((r) => r.source.place) : places;
    const labels = axis.map((p) => {
      const name = p === "china" ? "China" : countryName(p);
      return typeof name === "string" ? name : name[en ? 1 : 0];
    });
    const listen = (event: Selection) => {
      const p = axis[event.points[0]?.pointNumber ?? -1];
      if (p) select?.(p);
    };
    void import("plotly.js-basic-dist-min")
      .then(async ({ default: Plotly }) => {
        if (stale) return;
        const traces = comparison
          ? [false, true].map((isOther) => {
              const { rows, label } = comparison;
              const name = isOther ? label : "Villarino";
              const y = rows.map((row) => (isOther ? row.count : row.reference));
              return {
                name,
                type: "bar",
                x: rows.map((_, i) => i + 1),
                y,
                marker: { color: isOther ? comparisonInk : ink.villarino },
                customdata: rows.map(({ key, source }, i) => {
                  const n = y[i];
                  if (n == null) return "";
                  const prefix = source.kind === "estimate" ? "≈ " : "";
                  const heading = isOther
                    ? ""
                    : labels[i] +
                      " · " +
                      source.year +
                      "<br>" +
                      method(source, en) +
                      " · " +
                      source.provider +
                      "<br>";
                  return (
                    heading + (isOther ? key : "VILLARINO") + " <b>" + prefix + format(n) + "</b>"
                  );
                }),
                hovertemplate: "%{customdata}<extra></extra>",
              };
            })
          : (bars ? charts.bars : charts.lines)
              .filter((t) => active?.includes(t.name.toLowerCase() as Surname))
              .map((t) => {
                const key = t.name.toLowerCase() as Surname;
                const text = t.y.map(
                  (n, i) => labels[i] + " · " + t.name + " <b>" + format(n) + "</b>",
                );
                return {
                  ...structuredClone(t),
                  customdata: text,
                  hovertemplate: "%{customdata}<extra></extra>",
                  ...(bars
                    ? {
                        marker: { color: ink[key] },
                        textposition: "none",
                        opacity: 0.92,
                      }
                    : {
                        mode: "lines+markers",
                        line: { color: ink[key], width: 2.6 },
                        fill: "tozeroy",
                        fillcolor: ink[key] + "18",
                        hoveron: "points",
                        marker: {
                          size: compact ? 7 : 9,
                          color: ink[key],
                          line: { color: "white", width: 1.4 },
                        },
                      }),
                };
              });
        const highest = Math.max(...traces.flatMap((t) => t.y.map((value) => value ?? 0)));
        const powers = Math.floor(Math.log10(highest));
        const ticks = Array.from({ length: powers + 1 }, (_, i) => 10 ** i);
        const graph = await Plotly.newPlot(
          node,
          traces,
          {
            autosize: true,
            margin: { t: 20, r: compact ? 4 : 16, b: 38, l: compact ? 39 : 62 },
            height: 350,
            font: { family: "system-ui, sans-serif", size: compact ? 10 : 12, color: "#354554" },
            showlegend: false,
            barmode: "group",
            hovermode: "x unified",
            hoverdistance: -1,
            dragmode: false,
            hoverlabel: {
              bgcolor: "#ffffff",
              bordercolor: "#d1d9df",
              font: { size: compact ? 11 : 13, color: "#12263c" },
            },
            xaxis: {
              tickmode: "array",
              tickvals: axis.map((_, i) => i + 1),
              ticktext: axis.map((p, i) =>
                comparison
                  ? (showNames ? labels[i] : placeCodes[p]) +
                    (compact ? "" : "<br>" + comparison.rows[i]!.source.year)
                  : placeCodes[p],
              ),
              range: [0.5, axis.length + 0.5],
              fixedrange: true,
              showgrid: false,
              tickangle: compact && !comparison ? -50 : 0,
              zeroline: false,
            },
            yaxis: {
              fixedrange: true,
              gridcolor: "#dce2ea",
              zerolinecolor: "#ccd6e0",
              type: log ? "log" : "linear",
              ...(log
                ? {
                    range: [-0.07, Math.log10(highest) + 0.22],
                    tickmode: "array",
                    tickvals: ticks,
                    ticktext: ticks.map((n) =>
                      n >= 1e6 ? n / 1e6 + " M" : n >= 1e3 ? n / 1e3 + " k" : String(n),
                    ),
                  }
                : { rangemode: "tozero", nticks: 7 }),
            },
          },
          { responsive: true, displayModeBar: false, scrollZoom: false, displaylogo: false },
        );
        if (stale) return;
        graph.on("plotly_hover", listen);
        graph.on("plotly_click", listen);
        release = () => Plotly.purge(node);
      })
      .catch(() => {
        if (!stale) setError(true);
      });
    return () => {
      stale = true;
      release?.();
    };
  }, [active, log, bars, en, select, comparison, layout]);
  return error ? (
    <p role="status">
      {ui("Consulta la tabla de datos debajo del gráfico.", "See the data table below the chart.")}
    </p>
  ) : (
    <div className="plot-scroll">
      <div ref={ref} className="ggplot" aria-hidden="true" />
    </div>
  );
}
