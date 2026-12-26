import { countryService, launchCountries, readCodes } from "./readerMap";

// Read-only fallback. Never forward the reader's headers or mark the server as a visitor.
export async function visitorMap(request: Request): Promise<Response> {
  if (request.method !== "GET")
    return new Response(null, { status: 405, headers: { Allow: "GET" } });
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const response = await fetch(countryService, { signal: AbortSignal.timeout(4500) });
    const codes = await readCodes(response);
    return Response.json({ active: true, codes }, { headers });
  } catch {
    return Response.json({ active: false, codes: launchCountries }, { headers });
  }
}
