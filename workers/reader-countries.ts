// Deploy as a standalone Cloudflare module with a D1 binding named COUNTRIES.
// The browser never supplies a country, an IP, a name, a timestamp or a page identifier.
type EdgeRequest = Request & { cf?: { country?: string | null } };
type Database = {
  prepare(query: string): {
    bind(code: string): { run(): Promise<unknown> };
    all(): Promise<{ results: { code: string }[] }>;
  };
};

const site = "https://los-villarino.lovable.app";
const host = "villarino-readers.ghv8.workers.dev";
const headers = {
  "Access-Control-Allow-Origin": site,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};
const empty = (status: number) => new Response(null, { status, headers });

export default {
  async fetch(request: EdgeRequest, env: { COUNTRIES: Database }) {
    const url = new URL(request.url);
    if (
      url.hostname !== host ||
      url.protocol !== "https:" ||
      url.pathname !== "/countries" ||
      url.search
    )
      return empty(404);
    if (request.method === "OPTIONS") return empty(204);
    const write = request.method === "POST";
    if (!write && request.method !== "GET") return empty(405);
    if (write && request.headers.get("Origin") !== site) return empty(403);
    try {
      // Cloudflare can expose an empty POST as a stream. Reject actual payloads
      // without buffering or interpreting anything supplied by the client.
      if (write && request.body && !(await request.body.getReader().read()).done) return empty(403);
      const db = env.COUNTRIES;
      const { results } = await db.prepare("SELECT code FROM countries ORDER BY code").all();
      const codes = results.map((row) => row.code);
      const code = request.cf?.country;
      if (
        write &&
        code &&
        /^[A-Z]{2}$/.test(code) &&
        !["XX", "ZZ", "EU"].includes(code) &&
        request.headers.get("DNT") !== "1" &&
        request.headers.get("Sec-GPC") !== "1" &&
        !codes.includes(code)
      ) {
        await db.prepare("INSERT OR IGNORE INTO countries (code) VALUES (?)").bind(code).run();
        codes.push(code);
        codes.sort();
      }
      return Response.json({ active: true, codes }, { headers });
    } catch {
      return empty(503);
    }
  },
};
