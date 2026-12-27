import { useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { COUNTRIES, countryName } from "@/data";
import type { CountrySlug } from "@/data/types";
import { editor } from "@/data/editor";
import { useLang } from "@/lib/i18n";
import { archiveHost, demoHost, limits, parseSuggestion, reviewHost } from "@/lib/suggestions";

export function SuggestionForm({ slug }: { slug?: CountrySlug | undefined }) {
  const { lang, t, ui } = useLang();
  const uid = useId();
  const [state, setState] = useState<
    "idle" | "saving" | "sent" | "demo" | "invalid" | "busy" | "error"
  >("idle");
  const busy = useRef(false);
  const preview = import.meta.env.DEV;
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const data = new FormData(event.currentTarget);
    const payload = {
      ...Object.fromEntries(data),
      permission: data.has("permission"),
      language: lang,
    };
    if (!parseSuggestion(payload)) {
      setState("invalid");
      return;
    }
    const local = preview && window.location.origin === "http://127.0.0.1:5178";
    if (!local && window.location.origin !== archiveHost) {
      setState("error");
      return;
    }
    busy.current = true;
    setState("saving");
    try {
      const response = await fetch((local ? demoHost : reviewHost) + "/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify(payload),
      });
      if (response.status === 429) {
        setState("busy");
        return;
      }
      if (response.status === 400) {
        setState("invalid");
        return;
      }
      if (response.status !== 202 || (await response.json()).received !== true) throw new Error();
      setState(local ? "demo" : "sent");
    } catch {
      setState("error");
    } finally {
      busy.current = false;
    }
  }
  if (state === "sent" || state === "demo")
    return (
      <div className="suggest-card suggest-done ui" role="status">
        <CheckCircle2 aria-hidden size={26} />
        <strong>
          {state === "demo"
            ? ui("Prueba guardada en este Mac", "Test saved on this Mac")
            : ui("Propuesta recibida", "Suggestion received")}
        </strong>
        <p>
          {ui(
            "La ficha queda pendiente de revisión. Nada se ha publicado.",
            "The entry is awaiting review. Nothing has been published.",
          )}
        </p>
        <button className="action" type="button" onClick={() => setState("idle")}>
          {ui("Sugerir otro nombre", "Suggest another name")}
        </button>
      </div>
    );
  return (
    <form
      className="suggest-card ui"
      aria-labelledby={uid + "-title"}
      onSubmit={send}
      method="post"
      autoComplete="off"
    >
      <div>
        <h3 id={uid + "-title"}>{ui("¿Falta un Villarino?", "Missing a Villarino?")}</h3>
        <p>
          {ui(
            "Solo el editor recibe la propuesta. Antes de publicar una ficha, revisa la fuente y decide si la aprueba.",
            "Only the editor receives your suggestion. The editor checks the source and approves each entry before publication.",
          )}
        </p>
        {preview && (
          <small>
            {ui(
              "Prueba local · Usa solo datos ficticios.",
              "Local preview · Use fictional details only.",
            )}
          </small>
        )}
      </div>
      <fieldset disabled={state === "saving"}>
        <div className="suggest-pair">
          <label>
            {ui("Nombre completo", "Full name")}
            <input name="name" required maxLength={limits.name} placeholder="Andrea Villarino" />
          </label>
          <label>
            {ui("País", "Country")}
            <input
              name="country"
              required
              defaultValue={slug ? t(countryName(slug)) : ""}
              placeholder={ui("Escribe el país", "Enter country")}
              list={uid + "-countries"}
              maxLength={limits.country}
            />
            <datalist id={uid + "-countries"}>
              {COUNTRIES.map((c) => (
                <option key={c.slug} value={t(c.name)} />
              ))}
            </datalist>
          </label>
        </div>
        <label>
          {ui("Enlace a una fuente pública", "Public source link")}
          <input
            name="source"
            type="url"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={limits.source}
            placeholder="https://…"
            aria-describedby={uid + "-hint"}
          />
        </label>
        <p id={uid + "-hint"}>
          {ui(
            "Por ejemplo, un artículo, una publicación o un registro de archivo que mencione a la persona.",
            "For example, an article, publication or archival record that names the person.",
          )}
        </p>
        <label>
          {ui("¿Qué cuenta la fuente? (opcional)", "What does the source tell us? (optional)")}
          <textarea
            name="note"
            rows={2}
            maxLength={limits.note}
            placeholder={ui(
              "Sin datos privados ni de contacto.",
              "Leave out private and contact details.",
            )}
          />
        </label>
        <label hidden aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <label className="suggest-permission">
          <input name="permission" type="checkbox" required />
          <span>
            {ui(
              "Si la persona vive, cuento con su permiso para proponer esta ficha.",
              "If this person is living, I have their permission to suggest this entry.",
            )}
          </span>
        </label>
      </fieldset>
      {state === "invalid" && (
        <p role="alert">
          {ui(
            "Revisa el nombre completo con el apellido Villarino, el país y el enlace público (http o https).",
            "Check the full name including Villarino, the country and the public link (http or https).",
          )}
        </p>
      )}
      {state === "busy" && (
        <p role="alert">
          {ui(
            "Hay muchas propuestas. Vuelve a intentarlo en unos minutos.",
            "Many suggestions are arriving. Try again in a few minutes.",
          )}
        </p>
      )}
      {state === "error" && (
        <p role="alert">
          {ui(
            "No se pudo confirmar el envío. Inténtalo de nuevo o escribe al editor.",
            "Delivery could not be confirmed. Try again or email the editor.",
          )}{" "}
          <a href={"mailto:" + editor.email}>{editor.email}</a>
        </p>
      )}
      <button type="submit" className="action solid" disabled={state === "saving"}>
        <Send size={16} aria-hidden />
        {state === "saving"
          ? ui("Enviando…", "Sending…")
          : ui("Enviar para revisión", "Submit for review")}
      </button>
    </form>
  );
}
