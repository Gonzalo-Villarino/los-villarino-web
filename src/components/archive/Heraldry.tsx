import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { documents } from "@/data";

const gold = "#ffcc60",
  red = "#a42938",
  silver = "#fff9e6",
  ink = "#192632";
const arms = [
  {
    label: "Ginzo de Limia",
    place: "Ourense",
    title: ["Cuatro rosas de oro", "Four golden roses"],
    description: [
      "En la parte superior del escudo verde aparecen cuatro rosas doradas con tallo y centro rojo.",
      "Four golden roses with stems and red centres sit across the top of a green shield.",
    ],
  },
  {
    label: "Vigo I",
    place: "Pontevedra",
    title: ["Tres espadas y una rosa", "Three swords and a rose"],
    description: [
      "Tres bandas plateadas cruzan el fondo rojo en diagonal. Debajo hay tres espadas de plata con empuñaduras doradas y una rosa de plata.",
      "Three silver bands cross a red field diagonally. Below them sit three silver swords with golden hilts and a silver rose.",
    ],
  },
  {
    label: "Vigo II",
    place: "Pontevedra",
    title: ["Un águila de dos cabezas", "A double-headed eagle"],
    description: [
      "El escudo se divide en tres franjas horizontales. Arriba, un águila negra sobre plata. En el centro, un león dorado y cinco discos de plata sobre rojo. Abajo, tres barras verticales de oro sobre azul.",
      "The shield has three horizontal sections. A black eagle on silver sits above a golden lion and five silver discs on red. Three vertical gold stripes stand on blue below.",
    ],
  },
];
function Rose({ x, y, white = false }: { x: number; y: number; white?: boolean }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ")"}
      stroke={white ? "#985061" : "#94591c"}
      strokeWidth=".9"
      fill={white ? silver : gold}
    >
      {!white && (
        <path d="M-1 10 Q2 30 -3 43 H0 Q5 27 1 10 M0 33Q-1 19 -14 21Q-13 32 0 33 M2 27Q5 14 15 17Q14 28 2 27" />
      )}
      {[0, 72, 144, 216, 288].map((angle) => (
        <g key={angle} transform={"rotate(" + angle + ")"}>
          <path d="M0 -21 L5 -6 H-5Z" />
          <path d="M0 0 Q-17 -6 -10 -14 Q-7 -19 0 -16 Q7 -19 10 -14 Q17 -6 0 0" />
          <path fill="none" d="M-5 -10 Q-3 -6 0 -6 Q4 -6 5 -10 M0 -13V-7" />
        </g>
      ))}
      <circle r="5.4" fill={white ? silver : red} />
    </g>
  );
}
function Crest({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 240 275" aria-hidden="true">
      <defs>
        <clipPath id="shield-cut">
          <path d="M13 12H227V154A107 107 0 0 1 13 154Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#shield-cut)">
        <rect width="240" height="275" fill={["#12644e", red, silver][i]} />
        {i === 0 && [45, 95, 145, 195].map((x) => <Rose key={x} x={x} y={48} />)}
        {i === 1 && (
          <>
            {[0, 73, 146].map((x) => (
              <path key={x} d={"M" + x + " 0 l270 270"} stroke={silver} strokeWidth="24" />
            ))}
            {[49, 77, 105].map((x) => (
              <g key={x} transform={"translate(" + x + " 179)"}>
                <path d="M0 -64L5 -46L3 0H-3L-5 -46Z" fill={silver} />
                <path d="M0 -58V-4" stroke="#a49689" />
                <path d="M-11 -2Q0 -6 11 -2L12 3H2V21H-2V3H-12Z" fill={gold} />
                <circle cy="22" r="4" fill={gold} />
              </g>
            ))}
            <Rose x={144} y={203} white />
          </>
        )}
        {i === 2 && (
          <>
            <path fill={red} d="M0 95H240V180H0Z" />
            <path fill="#18508b" d="M0 180H240V275H0Z" />
            {[53, 108, 163].map((x) => (
              <rect key={x} x={x} y={180} width="24" height="100" fill={gold} />
            ))}
            {[1, -1].map((sign) => (
              <g key={sign} transform={"translate(120 54) scale(" + sign + " 1)"} fill={ink}>
                <path d="M-2 14Q-12 3 -5 -9Q-9 -23 -19 -22L-29 -19L-28 -25L-21 -28Q-19 -33 -12 -31L-6 -34L-9 -28Q-4 -28 -1 -22L-4 -23L1 -12V12Z" />
                <circle cx="-16" cy="-28" r="1.2" fill={silver} />
                <path d="M-4 1Q-23 0 -31 -16L-29 -12Q-49 -9 -68 -28Q-69 -17 -51 -8Q-63 -11 -71 -17Q-71 -6 -49 0Q-58 0 -68 -4Q-66 4 -45 7Q-57 8 -64 7Q-59 15 -39 13L-55 19Q-46 22 -24 14L-30 20L-7 9Z" />
                <path d="M0 5L-15 34L-6 31L-3 36L1 31Z M-4 7L-8 14L-25 26L-36 25L-29 28L-36 32L-27 30L-24 35L-23 29L-4 19Z" />
              </g>
            ))}
            <g fill={silver}>
              {[
                [48, 141],
                [86, 109],
                [120, 109],
                [154, 109],
                [192, 141],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r={7} />
              ))}
            </g>
            <g fill={gold}>
              <path d="M84 130L83 121L92 124L98 123L103 118L109 125L108 133Q123 138 138 133Q157 129 158 142L154 150L164 161L162 169H151Q146 165 154 164L144 154L139 151L129 167H115Q112 163 121 162L126 151L111 150L104 163L106 170H91Q88 166 96 164L94 151L84 145L74 149L70 157L63 151L69 143L84 139L88 135L78 135L74 129Z" />
              <path d="M149 136Q176 135 166 121Q159 111 154 128L161 124Q167 127 164 131Q187 115 173 137L156 144Z" />
              <circle cx="90" cy="129" r="1.4" fill={ink} />
            </g>
          </>
        )}
      </g>
      <path d="M13 12H227V154A107 107 0 0 1 13 154Z" fill="none" stroke={ink} strokeWidth="3" />
    </svg>
  );
}
export function Heraldry() {
  const [i, choose] = useState(0);
  const { t, ui } = useLang();
  const design = arms[i]!;
  const reference = documents.find((d) => d.entry?.hash === "heraldica")!;
  return (
    <section id="heraldica" className="chapter heraldry">
      <div className="eyebrow">{ui("Heráldica · Galicia", "Heraldry · Galicia")}</div>
      <h2 className="head2">
        {ui("¿Un escudo para todos los Villarino?", "One coat of arms for every Villarino?")}
      </h2>
      <p className="deck">
        {ui(
          "El Armorial del Reino de Galicia recoge tres diseños bajo el nombre Villarino. Uno figura en Ginzo de Limia y dos en Vigo. Compartir apellido no basta para atribuir estas armas a una familia. El archivo no ha demostrado un vínculo con la rama chilena.",
          "The Armorial del Reino de Galicia lists three designs under Villarino. One is associated with Ginzo de Limia and two with Vigo. A shared surname alone cannot establish a family’s right to these arms. The archive has found no proven link to the Chilean branch.",
        )}
      </p>
      <div
        className="quick ui flex flex-wrap gap-2 my-6"
        role="group"
        aria-label={ui("Comparar escudos", "Compare coats of arms")}
      >
        {arms.map((a, n) => (
          <button
            key={a.label}
            aria-controls="blason"
            aria-pressed={i === n}
            onClick={() => choose(n)}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div id="blason" className="shield-row" aria-live="polite">
        <Crest i={i} />
        <div>
          <div className="eyebrow">
            {design.place} · {4042 + i}
          </div>
          <h3 className="display">{t(design.title)}</h3>
          <p>{t(design.description)}</p>
          <p className="ui">
            {ui(
              "Ilustración moderna del archivo basada en la descripción escrita. La forma y los detalles son interpretativos.",
              "Modern illustration by the archive based on the written description. Shapes and details are interpretive.",
            )}
          </p>
          <div className="refs">
            <a
              target="_blank"
              rel="noreferrer"
              href={reference.url.split("#")[0] + "#page=" + (i === 0 ? 236 : 237)}
            >
              Valero de Bernabé · {i === 0 ? "236–237" : "237"} ↗
            </a>
            <a target="_blank" rel="noreferrer" href="https://apelidosgalicia.org/villarino-2033">
              Apelidos de Galicia ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
