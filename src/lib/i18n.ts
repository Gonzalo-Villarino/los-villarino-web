import { useSearch } from "@tanstack/react-router";
import type { Bi } from "@/data/types";

export type Lang = "es" | "en";

export function pick(b: Bi | null | undefined, lang: Lang): string {
  if (b == null) return "";
  if (typeof b === "string") return b;
  return (lang === "en" ? b[1] : b[0]) ?? b[0] ?? "";
}

/** Language lives in the URL (?lang=en) so every link, reload and deep link keeps it. */
export function useLang() {
  const search = useSearch({ strict: false }) as { lang?: string };
  const lang: Lang = search.lang === "en" ? "en" : "es";
  return {
    lang,
    en: lang === "en",
    t: (b: Bi | null | undefined) => pick(b, lang),
    /** Inline bilingual interface copy. */
    ui: (es: string, en: string) => (lang === "en" ? en : es),
  };
}

export const LANG_STORAGE_KEY = "archivo-villarino-lang";
