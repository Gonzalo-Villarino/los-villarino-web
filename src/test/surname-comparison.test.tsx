import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { SurnameComparison } from "@/components/archive/SurnameComparison";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

const locale = vi.hoisted(() => ({ en: false }));
vi.mock("@/lib/i18n", () => ({
  useLang: () => ({ en: locale.en, ui: (es: string, en: string) => (locale.en ? en : es) }),
}));

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it.each([false, true])("shows the 2014 world ranks, estimates and sources, English = %s", (en) => {
  locale.en = en;
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  try {
    act(() => root.render(<SurnameComparison />));
    const button = document.querySelector<HTMLButtonElement>("button")!;
    expect(button).toHaveTextContent(en ? "#45,455" : "#45.455");
    expect(button).toHaveTextContent("2014");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    act(() => button.click());
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog).toHaveTextContent(en ? "1 in 638,000" : "1 de cada 638.000");
    expect(dialog).toHaveTextContent("13 Pizarro");
    expect(dialog).toHaveTextContent(en ? "9,372 Wang" : "9.372 Wang");
    const rows = [...dialog.querySelectorAll("tbody tr")];
    expect(
      rows.map((row) =>
        [...row.children].map((cell) => cell.textContent?.replace(/[.,]/g, "").split(" ·")[0]),
      ),
    ).toEqual([
      ["Wang", "1", "107002577"],
      ["Garcia", "47", "10671483"],
      ["Smith", "130", "4458855"],
      ["Pizarro", "3794", "147855"],
      ["Villarino", "45455", "11417"],
    ]);
    for (const row of rows) {
      const link = row.querySelector("a")!;
      expect(link.href).toBe(
        "https://forebears.io/" +
          (en ? "" : "es/") +
          "surnames/" +
          link.firstChild?.textContent?.toLowerCase(),
      );
    }
    act(() =>
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })),
    );
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  } finally {
    act(() => root.unmount());
  }
});
