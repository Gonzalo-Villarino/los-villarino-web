// The public site can submit suggestions, but cannot read the editorial queue.
export const archiveHost = "https://los-villarino.lovable.app";
export const reviewHost = "https://villarino-suggestions.ghv8.workers.dev";
export const demoHost = "http://127.0.0.1:5194";
export const limits = { name: 120, country: 75, source: 1500, note: 350 };

export function parseSuggestion(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const clean = (s: unknown) => (typeof s === "string" ? s.trim().normalize("NFC") : "");
  const name = clean(v["name"]),
    country = clean(v["country"]),
    note = clean(v["note"]);
  const source = clean(v["source"]);
  if (
    v["permission"] !== true ||
    v["website"] ||
    (v["language"] !== "es" && v["language"] !== "en")
  )
    return null;
  if (
    name.length > limits.name ||
    !/(^|[^\p{L}])Villarino(?=$|[^\p{L}])/iu.test(name) ||
    !/\p{L}/u.test(name.replace(/Villarino/giu, ""))
  )
    return null;
  if (!/\p{L}/u.test(country) || country.length > limits.country || note.length > limits.note)
    return null;
  if (/[<>\p{Cc}\p{Cf}]/u.test(name + country) || /[\p{Cf}]/u.test(note)) return null;
  if (
    !/^https?:\/\//i.test(source) ||
    /[\s\\<>\p{Cc}\p{Cf}]/u.test(source) ||
    source.length > limits.source
  )
    return null;
  try {
    const url = new URL(source);
    // The editor opens public links manually. Never fetch a submitted URL on the server.
    if (
      url.username ||
      url.password ||
      url.port ||
      !/\.[a-z][a-z0-9-]+$/i.test(url.hostname) ||
      /\.(local|localhost|internal|lan|home|onion)$/i.test(url.hostname)
    )
      return null;
    return { name, country, source: url.href, note, language: v["language"] };
  } catch {
    return null;
  }
}
