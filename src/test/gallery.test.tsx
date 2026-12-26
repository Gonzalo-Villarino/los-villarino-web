import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { PlaceStories } from "@/components/archive/PlaceStories";

vi.mock("@/lib/i18n", () => ({
  useLang: () => ({
    t: (value: string | string[]) => (Array.isArray(value) ? value[1] : value),
    ui: (_: string, en: string) => en,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/components/archive/viewer-context", () => ({
  useViewer: () => ({ openImage: vi.fn() }),
}));
vi.mock("@/components/archive/Atlas", () => ({ Flag: () => null }));

let root: Root;
afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
function mount(cached: boolean, reduced = false) {
  vi.useFakeTimers();
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(cached);
  vi.stubGlobal("matchMedia", () => ({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private cb: (rows: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.cb([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  root = createRoot(document.body.appendChild(document.createElement("div")));
  act(() => root.render(<PlaceStories />));
}
const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const click = (name: string) =>
  act(() =>
    document.querySelector<HTMLButtonElement>('button[aria-label="' + name + '"]')!.click(),
  );

it("advances a cached slide after four seconds, restarts after navigation and stays paused when requested", () => {
  mount(true);
  tick(3999);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("1 / 50");
  tick(1);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("2 / 50");
  tick(3500);
  click("Previous image");
  tick(3999);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("1 / 50");
  click("Pause carousel");
  click("Previous image");
  tick(9000);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("50 / 50");
  click("Next image");
  click("Play carousel");
  tick(4000);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("2 / 50");
});
it("gives a slow image the full four seconds starting at load", () => {
  mount(false);
  tick(7000);
  act(() => {
    document.querySelector("img")!.dispatchEvent(new Event("load"));
  });
  tick(3999);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("1 / 50");
  tick(1);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("2 / 50");
});
it("respects reduced motion without disabling navigation", () => {
  mount(true, true);
  tick(9000);
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("1 / 50");
  click("Next image");
  expect(document.querySelector(".slide-controls span")?.textContent).toBe("2 / 50");
});
