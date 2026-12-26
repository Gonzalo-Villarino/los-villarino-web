import { canReport, countryService, launchCountries, readCodes, type Code } from "./readerMap";

type Snapshot = { codes: Code[]; status: "initial" | "updated" | "read-only" | "offline" };
const initial: Snapshot = { codes: launchCountries, status: "initial" };
let current = initial;
let sent = false;
let busy = false;
let lastRefresh = 0;
const listeners = new Set<() => void>();
export const snapshot = () => current;
export const serverSnapshot = () => initial;
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// One empty POST per visible production page load. Only the edge infers a country.
// A shared snapshot lets a visit on any route appear on the homepage without a reload.
export async function refreshCountries() {
  if (document.visibilityState !== "visible" || busy || Date.now() - lastRefresh < 5000) return;
  busy = true;
  try {
    let codes: Code[] | undefined;
    if (!sent && canReport(window.location.origin, navigator)) {
      try {
        codes = await readCodes(
          await fetch(countryService, {
            method: "POST",
            mode: "cors",
            credentials: "omit",
            referrerPolicy: "origin",
            keepalive: true,
            signal: AbortSignal.timeout(6500),
          }),
        );
        sent = true;
      } catch {
        // Blocked cross-origin requests can still read the aggregate via the site.
      }
    }
    if (!codes) {
      codes = await readCodes(
        await fetch("/api/reader-countries", {
          mode: "same-origin",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          cache: "no-store",
          signal: AbortSignal.timeout(6500),
        }),
      );
    }
    current = {
      codes: [...new Set([...current.codes, ...codes])].sort(),
      status: sent ? "updated" : "read-only",
    };
  } catch {
    current = { ...current, status: "offline" };
  } finally {
    busy = false;
    lastRefresh = Date.now();
    listeners.forEach((fn) => fn());
  }
}
