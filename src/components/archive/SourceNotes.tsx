import { Link } from "@tanstack/react-router";
import { editor } from "@/data/editor";
import { useLang } from "@/lib/i18n";

export function SourceNotes({ filtered = false }: { filtered?: boolean }) {
  const { ui } = useLang();
  const subject = ui(
    "Archivo Villarino · Corrección o retiro de una ficha",
    "Villarino Archive · Correction or removal request",
  );
  return (
    <aside
      className="source-notes ui"
      aria-label={ui("Fuentes y privacidad", "Sources and privacy")}
    >
      <div>
        <strong>{ui("Fuentes genealógicas", "Genealogical sources")}</strong>
        <p>
          {ui(
            "El archivo enlaza a documentos originales, índices y perfiles colaborativos de ",
            "The archive links to original records, indexes and collaborative profiles on ",
          )}
          <a href="https://www.familysearch.org/" target="_blank" rel="noreferrer">
            FamilySearch
          </a>
          {ui(
            ". Los perfiles aportan pistas que deben verificarse con los documentos originales.",
            ". Profiles provide leads that should be checked against the original records.",
          )}{" "}
          {ui("Algunos registros requieren iniciar sesión.", "Some records require sign-in.")}
        </p>
        {!filtered && (
          <Link to="/documentos" search={{ q: "FamilySearch" }} className="source-action">
            {ui("Ver las fuentes de FamilySearch", "View FamilySearch sources")}{" "}
            <span aria-hidden>→</span>
          </Link>
        )}
      </div>
      <div>
        <strong>{ui("Privacidad", "Privacy")}</strong>
        <p>
          {ui(
            "Las fichas del siglo XXI se basan en fuentes públicas disponibles en internet. Para proponer una ficha de una persona viva se requiere su permiso. El archivo también incluye recuerdos familiares y resultados de ADN que el editor decidió compartir sobre sí mismo.",
            "The 21st-century profiles draw on publicly available online sources. Anyone suggesting a living person must have that person’s permission. The archive also includes family recollections and DNA results the editor chose to share about himself.",
          )}
        </p>
        <a
          className="source-action"
          href={"mailto:" + editor.email + "?subject=" + encodeURIComponent(subject)}
        >
          {ui(
            "Solicitar una corrección o el retiro de una ficha",
            "Request a correction or removal",
          )}{" "}
          <span aria-hidden>↗</span>
        </a>
      </div>
    </aside>
  );
}
