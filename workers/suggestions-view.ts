export type Entry = {
  id: string;
  name: string;
  country: string;
  source: string;
  note: string;
  language: string;
  created_at: number;
};
const escapeHtml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export function inbox(
  rows: Entry[],
  status: "pending" | "approved" | "declined",
  en: boolean,
  page: number,
) {
  const ui = (es: string, eng: string) => (en ? eng : es);
  const lang = ui("es", "en");
  const url = (view: string, num = 1) =>
    "?status=" + view + "&amp;lang=" + lang + "&amp;page=" + num;
  const title = ui("Propuestas del archivo", "Archive suggestions");
  const tabs = {
    pending: ui("Pendientes", "Pending"),
    approved: ui("Aprobadas", "Approved"),
    declined: ui("Descartadas", "Declined"),
  };
  const action = (key: string, label: string) =>
    `<button name="decision" value="${key}">${label}</button>`;
  const cards = rows
    .slice(0, 25)
    .map((r) => {
      const date = new Date(r.created_at * 1000).toLocaleDateString(lang, {
        dateStyle: "medium",
        timeZone: "UTC",
      });
      const source = new URL(r.source);
      return `<article>
      <small>${escapeHtml(r.country)} · ${date} · ${escapeHtml(r.language.toUpperCase())}</small>
      <h2>${escapeHtml(r.name)}</h2>
      ${r.note ? `<p>${escapeHtml(r.note)}</p>` : ""}
      <a href="${escapeHtml(source.href)}" rel="noopener noreferrer nofollow" target="_blank">${ui("Comprobar fuente", "Check source")} · ${escapeHtml(source.hostname)} ↗</a>
      <form method="post"><input type="hidden" name="id" value="${escapeHtml(r.id)}">
      ${status === "pending" ? action("approved", ui("Aprobar", "Approve")) : action("pending", ui("Volver a pendientes", "Return to pending"))}
      ${status !== "declined" ? action("declined", ui("Descartar", "Decline")) : ""}
      </form>
      ${status === "declined" ? `<details><summary>${ui("Eliminar de la bandeja", "Remove from inbox")}</summary><form method="post"><input type="hidden" name="id" value="${escapeHtml(r.id)}"><label><input name="confirm" value="yes" required type="checkbox"> ${ui("Borrar para siempre", "Delete permanently")}</label>${action("delete", ui("Eliminar", "Delete"))}</form></details>` : ""}
    </article>`;
    })
    .join("");
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Villarino</title><style>
  *{box-sizing:border-box}body{background:#f5f6fa;color:#172238;font:16px/1.5 -apple-system,system-ui,sans-serif;margin:0}main{max-width:880px;width:92%;margin:3rem auto}h1,h2{font-family:Georgia,serif;font-weight:500;line-height:1.15;margin:.75rem 0}h1{font-size:clamp(32px,6vw,54px)}h2{font-size:27px}small{font-weight:600;color:#3d546f;letter-spacing:.02em}p{color:#445364;max-width:68ch}header,nav,form,footer{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}header,footer{justify-content:space-between}nav{margin:1.6rem 0 1rem}article{border-radius:20px;border:1px solid #d9e2ed;background:white;padding:clamp(1.2rem,4vw,2rem);margin:1rem 0;overflow-wrap:anywhere}article p{white-space:pre-wrap}a{color:#075ba4;text-decoration:none;font-weight:600}a:hover,summary:hover{text-decoration:underline}button,nav a{border-radius:2rem;font:600 .94rem/1.4 system-ui;padding:.65rem 1rem;border:1px solid #bccddd;background:white;color:#174268;cursor:pointer}nav a[aria-current=page],button[value=approved]{background:#075ba4;color:white;border-color:#075ba4}button[value=delete]{color:#973223}form{margin-top:1rem}summary{cursor:pointer;margin-top:1rem;color:#963624}
  </style></head><body><main><header><small>ARCHIVO VILLARINO · ${ui("REVISIÓN PRIVADA", "PRIVATE REVIEW")}</small><a href="?status=${status}&amp;page=${page}&amp;lang=${ui("en", "es")}">${ui("English", "Español")}</a></header>
  <h1>${title}</h1><p>${ui("Verifica la fuente antes de aprobar. Las propuestas aprobadas quedan en una lista privada para preparar la ficha en español e inglés. La publicación es un paso aparte.", "Check the source before approving. Approved suggestions stay in a private list for preparing Spanish and English entries. Publishing is a separate step.")}</p>
  <nav>${Object.entries(tabs)
    .map(
      ([key, label]) =>
        `<a href="${url(key)}" ${key === status ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("")}</nav>
  ${cards || `<article>${ui("No hay propuestas en esta página.", "No suggestions on this page.")}</article>`}
  <footer>${page > 1 ? `<a href="${url(status, page - 1)}">← ${ui("Anterior", "Previous")}</a>` : ""}${rows.length > 25 ? `<a href="${url(status, page + 1)}">${ui("Siguiente", "Next")} →</a>` : ""}</footer>
  </main></body></html>`;
}
