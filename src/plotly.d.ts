declare module "plotly.js-basic-dist-min" {
  export type Selection = { points: { pointNumber: number }[] };
  export interface Chart extends HTMLElement {
    on(type: "plotly_hover" | "plotly_click", callback: (event: Selection) => void): void;
  }
  const plotly: {
    newPlot(element: HTMLElement, traces: object[], layout: object, config: object): Promise<Chart>;
    purge(element: HTMLElement): void;
  };
  export default plotly;
}
