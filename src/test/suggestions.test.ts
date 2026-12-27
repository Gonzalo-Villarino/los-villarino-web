// @vitest-environment node
import { readFileSync } from "node:fs";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, it } from "vitest";
import { archiveHost, reviewHost, parseSuggestion } from "../lib/suggestions";
import worker, { type Bindings } from "../../workers/suggestions";
import type { Entry } from "../../workers/suggestions-view";

const sample = {
  name: "Ana Ejemplo Villarino",
  country: "Argentina",
  source: "https://example.org/public",
  note: "<b>Example</b>",
  permission: true,
  language: "es",
};
const password = randomBytes(32).toString("hex");
let db: DatabaseSync;
const auth = { Authorization: "Basic " + btoa("editor:" + password) };
const env: Bindings = {
  EDITOR_AUTH_SHA256: createHash("sha256").update(auth.Authorization).digest("hex"),
  SUGGESTIONS: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      let args: (string | number)[] = [];
      return {
        bind(...p) {
          args = p;
          return this;
        },
        async run() {
          return { meta: { changes: Number(stmt.run(...args).changes) } };
        },
        async all() {
          return { results: stmt.all(...args) as unknown as Entry[] };
        },
      };
    },
  },
};
beforeEach(() => {
  Object.defineProperty(crypto.subtle, "timingSafeEqual", {
    configurable: true,
    value: timingSafeEqual,
  });
  db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../../workers/suggestions.sql", import.meta.url), "utf8"));
});
afterEach(() => {
  Reflect.deleteProperty(crypto.subtle, "timingSafeEqual");
  db.close();
});
const send = (fields: Record<string, unknown> = {}, origin = archiveHost) =>
  worker.fetch(
    new Request(reviewHost + "/suggestions", {
      method: "POST",
      body: JSON.stringify({ ...sample, ...fields }),
      headers: { Origin: origin, "Content-Type": "application/json" },
    }),
    env,
  );
const inbox = (query = "") =>
  worker.fetch(new Request(reviewHost + "/review" + query, { headers: auth }), env);
const decision = (id: string, choice: string, status = "pending", origin = reviewHost) =>
  worker.fetch(
    new Request(reviewHost + "/review?status=" + status, {
      method: "POST",
      body: new URLSearchParams({ id, decision: choice }),
      headers: { ...auth, Origin: origin },
    }),
    env,
  );
it("keeps submissions private, treats an approval as a decision only, and escapes text", async () => {
  const response = await send({ status: "approved" });
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ received: true });
  const item = db.prepare("SELECT * FROM suggestions").get()!;
  expect(item["status"]).toBe("pending");
  const id = String(item["id"]);
  expect((await worker.fetch(new Request(reviewHost + "/review"), env)).status).toBe(401);
  expect(
    (
      await worker.fetch(
        new Request(reviewHost + "/suggestions", { headers: { Origin: archiveHost } }),
        env,
      )
    ).status,
  ).toBe(405);
  const wrong = new Request(reviewHost + "/review", {
    headers: { Authorization: "Basic " + btoa("editor:" + env.EDITOR_AUTH_SHA256) },
  });
  expect((await worker.fetch(wrong, env)).status).toBe(401);
  const page = await (await inbox()).text();
  expect(page).toContain("Ana Ejemplo Villarino");
  expect(page).toContain("&lt;b&gt;Example&lt;/b&gt;");
  expect((await decision(id, "approved", "pending", archiveHost)).status).toBe(403);
  expect((await decision(id, "publish")).status).toBe(400);
  expect((await decision(id, "approved")).status).toBe(303);
  expect((await send({ note: "changed" })).status).toBe(202);
  expect(await (await inbox()).text()).not.toContain(sample.name);
  const list = await (await inbox("?status=approved&lang=en")).text();
  expect(list).toContain(sample.name);
  expect(list).toContain("Publishing is a separate step");
  expect(list).not.toContain("changed");
  await decision(id, "pending", "approved");
  await decision(id, "declined");
  expect(await (await inbox("?status=declined")).text()).toContain(sample.name);
  expect((await decision(id, "delete", "declined")).status).toBe(400);
});
it("accepts second surnames and hyphenated names, validates links and requires permission", async () => {
  expect(parseSuggestion({ ...sample, name: "Ana Toting-Villarino" })).toBeTruthy();
  expect(parseSuggestion({ ...sample, name: "Ana Villarino Pérez" })).toBeTruthy();
  for (const source of [
    "",
    "mailto:test@example.org",
    "javascript:void(0)",
    "http://127.0.0.1/",
    "https://user@example.org",
    "https://localhost/private",
  ]) {
    expect((await send({ source })).status).toBe(400);
  }
  for (const invalid of [
    { name: "Ana Villarinos" },
    { country: "" },
    { permission: false },
    { note: "x".repeat(351) },
    { website: "bot" },
  ]) {
    expect((await send(invalid)).status).toBe(400);
  }
  expect((await send({ note: "x".repeat(14000) })).status).toBe(413);
  expect((await send({}, "https://example.org")).status).toBe(403);
  expect(db.prepare("SELECT * FROM suggestions").all()).toHaveLength(0);
});
it("limits submission bursts and fails closed until the review password is configured", async () => {
  expect(
    (await worker.fetch(new Request(reviewHost + "/review"), { SUGGESTIONS: env.SUGGESTIONS }))
      .status,
  ).toBe(503);
  for (let i = 0; i < 20; i++) expect((await send({ source: sample.source + i })).status).toBe(202);
  expect((await send({ source: sample.source + "last" })).status).toBe(429);
});
