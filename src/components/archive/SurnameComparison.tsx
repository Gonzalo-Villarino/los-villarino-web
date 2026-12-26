import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useLang } from "@/lib/i18n";

import { Link } from "@tanstack/react-router";
import { forebears, surnameKeys, surnames } from "@/data/surnames";

const { villarino, pizarro, wang } = surnames;
const records = [...surnameKeys].sort((a, b) => surnames[a].rank - surnames[b].rank);

export function SurnameComparison() {
  const { ui, en } = useLang();
  const format = new Intl.NumberFormat(ui("es-CL", "en-US")).format;
  const ratio = (people: number) => format(Math.round(people / villarino.people));

  return (
    <Dialog.Root>
      <Dialog.Trigger className="world-rank" id="ranking">
        <strong>#{format(villarino.rank)}</strong>
        <span>
          {ui("Puesto mundial en 2014", "World rank in 2014")}
          <span className="ui compare-action">
            {ui("Comparar apellidos", "Compare surnames")} <ArrowRight size={16} aria-hidden />
          </span>
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/50" />
        <Dialog.Content className="ui surname-comparison">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">
              {ui("Forebears · Estimaciones de 2014", "Forebears · 2014 estimates")}
            </p>
            <Dialog.Close
              className="inline-grid size-11 shrink-0 place-items-center rounded-full bg-sand hover:bg-teal-soft"
              aria-label={ui("Cerrar", "Close")}
            >
              <X size={19} aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Title className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {ui("¿Qué tan común es Villarino?", "How common is Villarino?")}
          </Dialog.Title>
          <Dialog.Description className="my-4 text-pretty">
            {ui("En 2014, alrededor de ", "In 2014, about ")}
            <b>{ui("1 de cada 638.000 personas", "1 in 638,000 people")}</b>
            {ui(" en el mundo se apellidaba Villarino.", " worldwide had the surname Villarino.")}
          </Dialog.Description>
          <table>
            <thead>
              <tr>
                <th scope="col">{ui("Apellido", "Surname")}</th>
                <th scope="col">{ui("Puesto mundial", "World rank")}</th>
                <th scope="col">{ui("Personas", "People")}</th>
              </tr>
            </thead>
            <tbody>
              {records.map((key) => {
                const entry = surnames[key];
                return (
                  <tr key={entry.name} className={entry === villarino ? "our-row" : undefined}>
                    <th scope="row">
                      <a href={forebears(key, en)} target="_blank" rel="noopener noreferrer">
                        {entry.name}
                        <ArrowUpRight size={14} aria-hidden />
                        <span className="sr-only"> · Forebears</span>
                      </a>
                    </th>
                    <td>{format(entry.rank)}</td>
                    <td>{format(entry.people)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-4 text-pretty">
            {ui("Por cada Villarino había unos ", "For every Villarino, there were about ")}
            <b>{ratio(pizarro.people)} Pizarro</b>
            {ui(" y ", " and ")}
            <b>{ratio(wang.people)} Wang</b>.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {ui(
              "Cada apellido enlaza a su ficha en Forebears. Las cifras corresponden a la grafía indicada.",
              "Each surname links to its Forebears entry. Estimates are for the spellings shown.",
            )}
          </p>
          <Dialog.Close asChild>
            <Link
              to="/estadisticas"
              hash="grafico"
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-teal hover:underline"
            >
              {ui("Comparar otro apellido", "Compare your surname")}{" "}
              <ArrowRight size={16} aria-hidden />
            </Link>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
