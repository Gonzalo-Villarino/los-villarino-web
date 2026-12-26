import points from "@/data/country-points.json";

// Optional production binding. Only a presence flag per country, with no client-provided location.
type KV = {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string) => Promise<void>;
  list: (opts: { prefix: string }) => Promise<{ keys: { name: string }[] }>;
};
type Environment = { READER_COUNTRIES?: KV; ARCHIVE_PUBLIC_HOST?: string };
type EdgeRequest = Request & {
  cf?: { country?: string };
  runtime?: { cloudflare?: { env?: Environment } };
};
const allowed = (code: unknown): code is string =>
  typeof code === "string" && Object.hasOwn(points, code);
const prefix = "country:";
const respond = (active: boolean, codes: string[] = []) =>
  Response.json({ active, codes }, { headers: { "Cache-Control": "private, no-store" } });

export async function visitorMap(req: EdgeRequest, bindings: unknown): Promise<Response> {
  const env = req.runtime?.cloudflare?.env ?? (bindings as Environment | undefined);
  const store = env?.READER_COUNTRIES;
  const url = new URL(req.url);
  if (
    !store ||
    !env?.ARCHIVE_PUBLIC_HOST ||
    url.hostname !== env.ARCHIVE_PUBLIC_HOST ||
    url.protocol !== "https:" ||
    (url.hostname.endsWith(".lovable.app") && url.hostname.includes("preview--"))
  )
    return respond(false);
  try {
    if (req.method === "POST") {
      if (
        req.headers.get("Origin") !== url.origin ||
        req.headers.get("sec-fetch-site") !== "same-origin"
      )
        return new Response(null, { status: 403 });
      const code = req.cf?.country;
      if (allowed(code) && req.headers.get("DNT") !== "1" && req.headers.get("Sec-GPC") !== "1") {
        const key = prefix + code;
        if ((await store.get(key)) === null) await store.put(key, "1");
      }
      return new Response(null, { status: 204 });
    }
    if (req.method !== "GET") return new Response(null, { status: 405 });
    // At most one key per supported country, below the single-page KV key limit.
    const { keys } = await store.list({ prefix });
    return respond(true, keys.map((k) => k.name.slice(prefix.length)).filter(allowed));
  } catch {
    // Never retry on a quota error or expose details about the host.
    return respond(false);
  }
}
