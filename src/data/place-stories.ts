import type { Bi, CountrySlug } from "./types";

export const stops: {
  slug: CountrySlug;
  hash: string;
  name: Bi;
  line: Bi;
  photo: string;
  caption: Bi;
  credit: string;
  cc?: boolean;
}[] = [
  {
    slug: "argentina",
    photo: "lago-villarino",
    caption: ["Mirador de los Siete Lagos, Neuquén", "Seven Lakes lookout, Neuquén"],
    credit: "Claudio Elias, 2017",
    cc: true,
    hash: "lago-villarino",
    name: ["Lago Villarino", "Lake Villarino"],
    line: ["Uno de los Siete Lagos de la Patagonia.", "One of Patagonia’s Seven Lakes."],
  },
  {
    slug: "espana",
    photo: "villarino-aires",
    caption: ["Vista del pueblo, Salamanca", "Town view, Salamanca"],
    credit: "Ayuntamiento de Villarino de los Aires",
    hash: "r1579",
    name: "Villarino de los Aires",
    line: [
      "Un pueblo de Salamanca que aparece en un pleito de 1579.",
      "A town in Salamanca named in a 1579 court case.",
    ],
  },
  {
    slug: "mexico",
    photo: "entrada-villarino",
    caption: ["Entrada del campamento, Punta Banda", "Campground entrance, Punta Banda"],
    credit: "On the Road in Mexico",
    hash: "campo",
    name: "Campo Villarino",
    line: [
      "Un campamento junto al mar en Punta Banda, al sur de Ensenada.",
      "A seaside campground in Punta Banda, south of Ensenada.",
    ],
  },
  {
    slug: "filipinas",
    photo: "naga-cebu",
    caption: [
      "Paseo marítimo de Naga, Cebú. La calle no aparece en la foto.",
      "Naga waterfront, Cebu. The street is not shown.",
    ],
    credit: "Patrickroque01, 2024",
    cc: true,
    hash: "nota",
    name: ["Calle Euseo M. Villarino", "Euseo M. Villarino Street"],
    line: [
      "Una calle de Naga, en Cebú, lleva el nombre de un dirigente local.",
      "A street in Naga, Cebu, honours a local leader.",
    ],
  },
  {
    slug: "brasil",
    photo: "bar-villarino",
    caption: ["Interior del bar, Río de Janeiro", "Inside the bar, Rio de Janeiro"],
    credit: "Riotur",
    hash: "casa-villarino",
    name: "Casa Villarino",
    line: [
      "En este bar de Río volvieron a encontrarse Tom Jobim y Vinicius de Moraes en 1956.",
      "Tom Jobim and Vinicius de Moraes met again at this Rio bar in 1956.",
    ],
  },
  {
    slug: "cuba",
    photo: "habana-plaza",
    caption: [
      "Plaza de Armas, La Habana · Postal de 1908",
      "Plaza de Armas, Havana · 1908 postcard",
    ],
    credit: "Harris Brothers",
    hash: "la-moda",
    name: ["Una revista en La Habana", "A magazine in Havana"],
    line: [
      "José J. Villarino cofundó La Moda en 1829.",
      "José J. Villarino co-founded La Moda in 1829.",
    ],
  },
];
