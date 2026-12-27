import { BookOpen, ExternalLink } from "lucide-react";
import { useLang } from "@/lib/i18n";

const records = {
  merced1789: {
    place: ["Buenos Aires · 1789", "Buenos Aires · 1789"],
    name: "Pablo Villarino",
    locator: ["La Merced · p. 480 · imagen 218 de 284", "La Merced · p. 480 · image 218 of 284"],
    action: ["Ver la partida en FamilySearch", "View the marriage record on FamilySearch"],
  },
  naga1928: {
    place: ["Naga, Cebú · 1928", "Naga, Cebu · 1928"],
    name: "Edilberto Villarino",
    locator: ["Índice de matrimonios · 22 de octubre", "Marriage index · 22 October"],
    action: ["Ver el índice en FamilySearch", "View the index on FamilySearch"],
  },
};

export function RecordLink({
  id,
  url,
  slide = false,
  onReading,
}: {
  id: keyof typeof records;
  url: string;
  slide?: boolean;
  onReading?: (value: boolean) => void;
}) {
  const { t } = useLang();
  const record = records[id];
  return (
    <a
      href={url}
      className={"record-link ui" + (slide ? " place-frame" : "")}
      target="_blank"
      rel="noreferrer"
      onFocus={() => onReading?.(true)}
      onBlur={() => onReading?.(false)}
    >
      <small>
        <BookOpen size={18} aria-hidden />
        {t(record.place)}
      </small>
      <strong className="display">{record.name}</strong>
      <small>{t(record.locator)}</small>
      <b>
        {t(record.action)} <ExternalLink size={15} aria-hidden />
      </b>
    </a>
  );
}
