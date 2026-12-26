import points from "@/data/country-points.json";

export const archiveOrigin = "https://los-villarino.lovable.app";
export const countryService = "https://villarino-readers.ghv8.workers.dev/countries";
export type Code = keyof typeof points;
// Verified countries in the launch site's Lovable Analytics report (26 Dec 2026).
// Also available during server rendering or if the country service is offline.
export const launchCountries: Code[] = ["CH", "CL", "US"];
export const isCode = (value: unknown): value is Code =>
  typeof value === "string" && Object.hasOwn(points, value);

export async function readCodes(response: Response): Promise<Code[]> {
  if (!response.ok) throw new Error("Country service unavailable");
  const data = (await response.json()) as { active?: boolean; codes?: unknown[] };
  if (data?.active !== true || !Array.isArray(data.codes)) throw new Error("No live country list");
  return [...new Set([...launchCountries, ...data.codes.filter(isCode)])].sort();
}

export function canReport(
  origin: string,
  browser: { doNotTrack?: string | null; globalPrivacyControl?: boolean; webdriver?: boolean },
) {
  return (
    origin === archiveOrigin &&
    browser.doNotTrack !== "1" &&
    !browser.globalPrivacyControl &&
    !browser.webdriver
  );
}
