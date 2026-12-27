// Standalone Worker. There is no public read route or publishing action.
import { archiveHost, parseSuggestion, reviewHost } from "../src/lib/suggestions.ts";
import { inbox, type Entry } from "./suggestions-view.ts";

type Statement = {
  bind(...values: (string | number)[]): Statement;
  run(): Promise<{ meta: { changes: number } }>;
  all(): Promise<{ results: Entry[] }>;
};
export interface Bindings {
  SUGGESTIONS: { prepare(sql: string): Statement };
  EDITOR_AUTH_SHA256?: string;
}

const protection = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};
const publicHeaders = {
  ...protection,
  "Access-Control-Allow-Origin": archiveHost,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const empty = (status: number, headers: HeadersInit = protection) =>
  new Response(null, { status, headers });
const accepted = () => Response.json({ received: true }, { status: 202, headers: publicHeaders });
const validStatus = (s: unknown) => s === "pending" || s === "approved" || s === "declined";

async function readBody(request: Request, max = 12288) {
  const reader = request.body?.getReader();
  if (!reader || Number(request.headers.get("Content-Length")) > max) return null;
  const buffer = new Uint8Array(max);
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (length + value.length > max) {
      await reader.cancel();
      return null;
    }
    buffer.set(value, length);
    length += value.length;
  }
  return new TextDecoder().decode(buffer.subarray(0, length));
}

async function submit(req: Request, db: Bindings["SUGGESTIONS"]) {
  if (req.headers.get("Origin") !== archiveHost) return empty(403);
  if (req.method === "OPTIONS") return empty(204, publicHeaders);
  if (req.method !== "POST") return empty(405, publicHeaders);
  if (req.headers.get("Content-Type")?.split(";")[0] !== "application/json")
    return empty(415, publicHeaders);
  const body = await readBody(req);
  if (body === null) return empty(413, publicHeaders);
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return empty(400, publicHeaders);
  }
  const data = parseSuggestion(payload);
  if (!data) return empty(400, publicHeaders);
  // Limit bursts without storing IP addresses. Resubmitting cannot change an
  // existing decision or leak whether this person is in the private queue.
  const result = await db
    .prepare(
      `INSERT INTO suggestions (id,name,country,source,note,language)
    SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM suggestions WHERE created_at > unixepoch()-60) < 20
    AND (SELECT count(*) FROM suggestions WHERE status = 'pending') < 1000
    ON CONFLICT DO NOTHING`,
    )
    .bind(crypto.randomUUID(), data.name, data.country, data.source, data.note, data.language)
    .run();
  if (result.meta.changes === 0) {
    const capacity = await db
      .prepare(
        `SELECT 1 WHERE
      (SELECT count(*) FROM suggestions WHERE created_at > unixepoch()-60)>=20
      OR (SELECT count(*) FROM suggestions WHERE status='pending')>=1000`,
      )
      .all();
    if (capacity.results.length) return empty(429, publicHeaders);
  }
  return accepted();
}

async function review(req: Request, env: Bindings, url: URL) {
  // Store only a verifier for a randomly generated 256-bit credential, never the password.
  const header = req.headers.get("Authorization") ?? "";
  const subtle = crypto.subtle as SubtleCrypto & {
    timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
  };
  const digest = new Uint8Array(await subtle.digest("SHA-256", new TextEncoder().encode(header)));
  const expected = Uint8Array.from(env.EDITOR_AUTH_SHA256!.match(/../g)!, (pair) =>
    parseInt(pair, 16),
  );
  if (!header.startsWith("Basic ") || !subtle.timingSafeEqual(digest, expected)) {
    return empty(401, {
      ...protection,
      "WWW-Authenticate": 'Basic realm="Archivo Villarino", charset="UTF-8"',
    });
  }
  const status = url.searchParams.get("status") || "pending";
  if (!validStatus(status)) return empty(400);
  const en = url.searchParams.get("lang") === "en";
  const page = Number(url.searchParams.get("page") || 1);
  if (!Number.isInteger(page) || page < 1 || page > 100000) return empty(400);
  const db = env.SUGGESTIONS;
  if (req.method === "POST") {
    if (
      req.headers.get("Origin") !== reviewHost ||
      req.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded"
    )
      return empty(403);
    const body = await readBody(req, 400);
    if (!body) return empty(400);
    const params = new URLSearchParams(body);
    const id = params.get("id"),
      action = params.get("decision");
    if (!id || !/^[a-f0-9-]{36}$/.test(id) || !action) return empty(400);
    if (action === "delete" && status === "declined" && params.get("confirm") === "yes") {
      await db.prepare("DELETE FROM suggestions WHERE id=? AND status='declined'").bind(id).run();
    } else {
      if (!validStatus(action) || action === status) return empty(400);
      await db
        .prepare("UPDATE suggestions SET status=?,reviewed_at=unixepoch() WHERE id=? AND status=?")
        .bind(action, id, status)
        .run();
    }
    return new Response(null, {
      status: 303,
      headers: { ...protection, Location: url.toString() },
    });
  }
  if (req.method !== "GET") return empty(405);
  const rows = await db
    .prepare(
      `SELECT id,name,country,source,note,language,created_at FROM suggestions
      WHERE status=? ORDER BY created_at DESC,id LIMIT 26 OFFSET ?`,
    )
    .bind(status, (page - 1) * 25)
    .all();
  return new Response(inbox(rows.results, status, en, page), {
    headers: { ...protection, "Content-Type": "text/html; charset=utf-8" },
  });
}
export default {
  async fetch(request: Request, env: Bindings) {
    const url = new URL(request.url);
    const intake = url.pathname === "/suggestions" && !url.search;
    if (url.origin !== reviewHost || (!intake && url.pathname !== "/review")) return empty(404);
    if (
      !env.SUGGESTIONS ||
      !env.EDITOR_AUTH_SHA256 ||
      !/^[a-f0-9]{64}$/.test(env.EDITOR_AUTH_SHA256)
    )
      return empty(503);
    try {
      return intake ? await submit(request, env.SUGGESTIONS) : await review(request, env, url);
    } catch {
      return empty(503, intake ? publicHeaders : protection);
    }
  },
};
