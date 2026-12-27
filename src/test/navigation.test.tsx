import { gallery } from "@/data/gallery";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getRouter } from "@/router";

async function renderAt(url: string) {
  const router = getRouter();
  router.update({
    context: router.options.context,
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await router.load();
  const html = renderToStaticMarkup(<RouterProvider router={router} />);
  return new DOMParser().parseFromString(html, "text/html");
}

describe.each([
  { query: "", label: "Inicio", back: "Cronología" },
  { query: "?lang=en", label: "Home", back: "Timeline" },
])("archive navigation in $label", ({ query, label, back }) => {
  it("keeps the two original FamilySearch destinations without embedding copies", async () => {
    for (const [slide, slug, ark] of [
      [18, "filipinas", "1:1:FN85-D7T"],
      [30, "argentina", "3:1:939D-VB9V-JZ"],
    ] as const) {
      const url = "https://www.familysearch.org/ark:/61903/" + ark;
      const item = gallery[slide - 1]!;
      expect(item.source).toBe(url);
      expect(item.file).toBeUndefined();
      const pages = [
        "/?slide=" + slide + (query ? "&lang=en" : ""),
        "/paises/" + slug + query,
        "/documentos" + query,
        ...(slug === "argentina" ? ["/paises/chile" + query] : []),
      ];
      for (const path of pages) {
        const page = await renderAt(path);
        const selector = path.startsWith("/?")
          ? ".place-stage a.record-link"
          : path.startsWith("/paises")
            ? "a.record-link"
            : "article.document a";
        expect(page.querySelector(selector + '[href="' + url + '"]')?.textContent).toContain(
          "FamilySearch",
        );
        expect(
          page.querySelector(
            'img[src*="familysearch.org"], img[src$="/partida.png"], img[src$="/cebu.jpg"]',
          ),
        ).toBeNull();
      }
    }
  });

  it("credits FamilySearch visibly and links to the catalogue and the editor", async () => {
    for (const path of ["/", "/documentos"]) {
      const doc = await renderAt(path + query);
      const note = doc.querySelector("main .source-notes")!;
      expect(note.closest("details")).toBeNull();
      expect(note.querySelector('a[href="https://www.familysearch.org/"]')).toBeTruthy();
      expect(note.textContent).toContain(query ? "original records" : "documentos originales");
      expect(note.textContent).toContain(
        query ? "publicly available online" : "públicas disponibles en internet",
      );
      expect(note.textContent).toContain(query ? "family recollections" : "recuerdos familiares");
      expect(note.textContent).toContain(query ? "permission" : "permiso");
      expect(note.querySelector('a[href^="mailto:"]')).toBeTruthy();
      expect(doc.querySelector('footer a[href$="#fuentes"]')?.getAttribute("href")).toBe(
        "/" + query + "#fuentes",
      );
      const url = new URL(
        note.querySelector('a[href*="q=FamilySearch"]')!.getAttribute("href")!,
        "https://example.org",
      );
      expect(url.pathname).toBe("/documentos");
      expect(url.searchParams.get("lang")).toBe(query ? "en" : null);
      expect(url.searchParams.get("q")).toBe("FamilySearch");
    }
    const filtered = await renderAt("/documentos?q=FamilySearch" + (query ? "&lang=en" : ""));
    expect(filtered.querySelector(".source-notes a[href*='q=FamilySearch']")).toBeNull();
    const rows = [...filtered.querySelectorAll("article.document")];
    expect(rows.length).toBeGreaterThanOrEqual(8);
    expect(rows.every((row) => row.querySelector('a[href*="familysearch.org/"]'))).toBe(true);
    for (const kind of query
      ? ["Record index", "Record image", "Collaborative profile"]
      : ["Índice de registro", "Imagen de registro", "Perfil colaborativo"]) {
      expect(rows.some((row) => row.querySelector(".meta")?.textContent === kind)).toBe(true);
    }
  });

  it("links directly to the suggestion form after Statistics in the current language", async () => {
    const page = await renderAt("/estadisticas" + query);
    const links = [...page.querySelectorAll("header nav a")];
    expect(links.at(-2)?.textContent).toBe(query ? "Statistics" : "Estadísticas");
    const suggestion = links.at(-1)!;
    expect(suggestion.textContent).toBe(query ? "Suggest a Villarino" : "Sugiere un Villarino");
    expect(suggestion.getAttribute("href")).toBe("/" + query + "#sugerir");
    expect(page.querySelector("footer nav li:last-child a")?.getAttribute("href")).toBe(
      "/" + query + "#sugerir",
    );
    const home = await renderAt("/" + query);
    expect(home.querySelectorAll("#sugerir form.suggest-card")).toHaveLength(1);
    expect(
      home.querySelector('header nav a[href$="#sugerir"]')?.getAttribute("aria-current"),
    ).toBeNull();
  });

  it("requires a source and permission for private suggestions in both directories and on the homepage", async () => {
    for (const path of ["/", "/siglo-xxi", "/paises/espana"]) {
      const page = await renderAt(path + query);
      const form = page.querySelector("form.suggest-card")!;
      expect(form.textContent).toContain(query ? "Submit for review" : "Enviar para revisión");
      expect(form.querySelector('input[name="source"][type="url"][required]')).toBeTruthy();
      expect(form.querySelector('input[name="permission"][required]')).toBeTruthy();
      if (path === "/paises/espana") {
        expect(form.querySelector('input[name="country"]')?.getAttribute("value")).toBe(
          query ? "Spain" : "España",
        );
      }
    }
  });

  it("explains how to interpret country and worldwide profile counts", async () => {
    for (const route of ["/paises/argentina", "/siglo-xxi"]) {
      const page = await renderAt(route + query);
      const section = page.querySelector("#find-person")!.parentElement!.parentElement!;
      expect(section.querySelector("input")?.getAttribute("aria-describedby")).toBe(
        "directory-scope",
      );
      expect(section.querySelector("#directory-scope")?.textContent).toContain(
        query ? "how common the surname is" : "distribución real del apellido",
      );
      const count = page.querySelectorAll('article[id^="xxi-"]').length;
      expect(count).toBeGreaterThanOrEqual(route === "/siglo-xxi" ? 391 : 80);
      expect(section.querySelector('[role="status"]')?.textContent).toContain(String(count));
    }
  });

  it("renders real launch countries in the reader map before JavaScript loads", async () => {
    const page = await renderAt("/" + query);
    const map = page.querySelector("#visitas")!;
    expect(
      [...map.querySelectorAll("[data-country]")].map((el) => el.getAttribute("data-country")),
    ).toEqual(["CH", "CL", "US"]);
    expect(map.querySelectorAll(".reader-dot")).toHaveLength(3);
    expect(map.querySelector(".reader-countries")?.textContent).toBe(
      query ? "Chile · Switzerland · United States" : "Chile · Estados Unidos · Suiza",
    );
  });

  it("links the translated footer to the public source alongside the author", async () => {
    const page = await renderAt("/documentos" + query);
    const footer = page.querySelector("footer#gonzalo");
    expect(footer?.querySelector('a[href="https://gonzalovillarino.com/"]')).toBeTruthy();
    const source = footer?.querySelector(
      'a[href="https://github.com/Gonzalo-Villarino/los-villarino-web"]',
    );
    expect(source?.textContent).toBe(query ? "View on GitHub" : "Ver en GitHub");
    expect(source?.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(source?.getAttribute("rel")).toContain("noopener");
  });

  it("explains the limits of shared surnames directly below the homepage tagline", async () => {
    const page = await renderAt("/" + query);
    const note = page.querySelector(".intro .slogan + .surname-note");
    const surnameOrder = query ? "first or second surname" : "primer o segundo apellido";
    expect(note?.textContent).toContain(surnameOrder);
    expect(page.querySelector("#aportar")?.textContent).toContain(surnameOrder);
    expect(page.querySelector("#aportar")?.textContent).toContain(
      query ? "records document the connection" : "documentos que acreditan el vínculo",
    );
    expect(note?.textContent).toContain(
      query
        ? "Sharing the Villarino surname does not necessarily imply a genealogical relationship or a common family origin."
        : "Compartir el apellido Villarino no implica necesariamente un parentesco genealógico ni un origen familiar común.",
    );
    expect(note?.nextElementSibling?.classList.contains("actions")).toBe(true);
  });

  it("separates the four-generation paternal line from the single DNA result", async () => {
    const page = await renderAt("/ciencia" + query);
    const example = page.querySelector("#por-que-y .paternal-example")!;
    const tree = example.querySelector("figure.paternal-tree")!;
    expect([...tree.querySelectorAll("ol li b")].map((n) => n.textContent)).toEqual([
      "Joaquín Villarino Galán",
      "Hernán Villarino Ramírez",
      "Gonzalo Eduardo Villarino Herrería",
      "Gonzalo Hernan Villarino Pizarro",
    ]);
    expect(tree.querySelectorAll(".generation-result")).toHaveLength(1);
    expect(tree.querySelector("li:last-child .generation-result")?.textContent).toContain("E-M183");
    expect(tree.querySelector("li:first-child .generation-role")?.textContent).toBe(
      query ? "Paternal great-grandfather" : "Bisabuelo paterno",
    );
    expect(example.textContent).toContain(
      query ? "occasional mutations" : "mutaciones ocasionales",
    );
    expect(example.textContent).toContain(query ? "would also be expected" : "cabe esperar");
    expect(example.textContent).toContain(
      query
        ? "no DNA results from either man"
        : "no cuenta con resultados de ADN de ninguno de los dos",
    );
    expect(
      example.querySelector(
        'a[href="https://www.genome.gov/about-genomics/fact-sheets/Y-Chromosome-facts"]',
      ),
    ).toBeTruthy();
    expect(example.querySelector('a[href*="/paises/chile"][href$="#arbol"]')).toBeTruthy();
  });

  it("shows both limits of E-M183 with clearly fictional examples", async () => {
    const page = await renderAt("/ciencia" + query);
    const example = page.querySelector("#por-que-y #apellido-y-adn")!;
    expect(example.querySelector(".over")?.textContent).toBe(
      query ? "Two fictional examples" : "Dos ejemplos ficticios",
    );
    const cases = example.querySelectorAll(".science-pair > div");
    expect(cases).toHaveLength(2);
    const cousins = cases[0]!.textContent;
    expect(cousins).toContain("Juan Villarino González");
    expect(cousins).toContain("Diego Villarino Rojas");
    expect(cousins).toContain(query ? "first cousins" : "primos hermanos");
    expect(cousins).toContain(
      query ? "only one belongs to E-M183" : "solo uno pertenezca a E-M183",
    );
    const match = cases[1]!.textContent;
    expect(match).toContain(query ? "thousands of years ago" : "hace miles de años");
    expect(match).toContain(
      query
        ? "can’t establish a recent family relationship"
        : "no demuestra un parentesco reciente",
    );
    expect(example.querySelector('a[href*="bcn.cl/leychile/"][href$="21334"]')).toBeTruthy();
    expect(example.querySelector('a[href*="medlineplus.gov/"]')).toBeTruthy();
    expect(example.querySelector('a[href$="s41598-017-16271-y"]')).toBeTruthy();
  });

  it("distinguishes the Buenos Aires record from a hypothetical family connection", async () => {
    const page = await renderAt("/ciencia" + query);
    const example = page.querySelector("#chile-argentina")!;
    const story = example.textContent;
    for (const word of [
      "Francisco Villarino Doupuy",
      "Buenos Aires",
      "Santiago",
      "1828",
      "E-M183",
    ]) {
      expect(story).toContain(word);
    }
    expect(story).toContain(query ? "If two families could" : "Si dos familias pudieran");
    expect(story).toContain(query ? "A third branch" : "Para incluir a una tercera");
    expect(example.querySelector('a[href$="FJ1N-5JG"]')).toBeTruthy();
    expect(example.querySelector('a[href*="/paises/chile"][href$="#historia"]')).toBeTruthy();
    expect(example.querySelector('a[href*="/paises/argentina"][href$="#vigo"]')).toBeTruthy();
  });

  it("keeps the house link outside the menu and returns to each year in the same language", async () => {
    const spain = await renderAt("/paises/espana" + query + "#r1358");
    const home = await renderAt("/" + query);
    const house = spain.querySelector("header a.home-link");
    expect(house?.closest("nav")).toBeNull();
    expect(house?.getAttribute("href")).toBe("/" + query);
    expect(house?.querySelector(".home-label")?.textContent).toBe(label);
    expect(house?.querySelector("svg")).toBeTruthy();
    expect(home.querySelectorAll(".country-shortcuts a")).toHaveLength(10);
    for (const year of ["1358", "1453", "1579"]) {
      const link = home.getElementById("fecha-" + year);
      expect(link?.getAttribute("href")).toBe("/paises/espana" + query + "#r" + year);
      const record = spain.getElementById("r" + year);
      const returnLink = record?.querySelector(".record-date a");
      expect(returnLink?.textContent).toBe(back);
      expect(returnLink?.getAttribute("href")).toBe("/" + query + "#fecha-" + year);
      expect(record?.querySelector("a[href^=https]")).toBeTruthy();
    }
  });
});

it("returns home from filtered documents with only the selected language", async () => {
  for (const [search, label, target] of [
    ["", "Volver al inicio", "/"],
    ["?country=chile&q=hernan", "Volver al inicio", "/"],
    ["?lang=en&country=espana&q=1358", "Back to home", "/?lang=en"],
  ] as const) {
    const doc = await renderAt("/documentos" + search);
    const back = doc.querySelector("main a.action");
    expect(back?.textContent).toBe(label);
    expect(back?.getAttribute("href")).toBe(target);
    if (search.includes("hernan")) {
      expect(doc.querySelector("main")?.textContent).toContain("Hernán Villarino Herrería");
      expect(doc.querySelector("main")?.textContent).not.toContain("Gonzalo Hernan");
    }
  }
});

it("keeps the six place controls, single full-size frame and working slide destinations in both languages", async () => {
  for (const lang of ["", "?lang=en"]) {
    const document = await renderAt("/" + lang);
    expect(document.querySelectorAll(".place-frame img")).toHaveLength(1);
    expect(document.querySelectorAll(".place-choices button")).toHaveLength(6);
    expect(document.querySelectorAll(".slide-controls button")).toHaveLength(3);
    expect(document.querySelector(".slide-controls")?.textContent).toContain("1 / 50");
    for (const country of new Set(gallery.map((s) => s.slug))) {
      const page = await renderAt("/paises/" + country + lang);
      for (const slide of gallery.filter((s) => s.slug === country)) {
        expect(page.getElementById(slide.hash), country + "#" + slide.hash).toBeTruthy();
      }
    }
  }
}, 20000);

it("opens specific slideshow images without losing their language or credit", async () => {
  const en = await renderAt("/?lang=en&slide=12#villarino-en-el-mapa");
  const es = await renderAt("/?slide=2#villarino-en-el-mapa");
  expect(en.querySelector("#place-view h3")?.textContent).toBe("Javiera Villarino");
  expect(en.querySelector("#place-view figcaption")?.textContent).toContain(
    "Juan López and Javiera Villarino",
  );
  expect(en.querySelector("#place-view .place-story")?.getAttribute("href")).toBe(
    "/paises/chile?lang=en#xxi-chile-javiera",
  );
  expect(es.querySelector("#place-view h3")?.textContent).toBe("Gonzalo Hernan Villarino Pizarro");
  expect((await renderAt("/?slide=0")).querySelector(".slide-controls")?.textContent).toContain(
    "1 / 50",
  );
});

it("distinguishes known relatives from a hypothetical origin for the surname", async () => {
  for (const lang of ["", "?lang=en"]) {
    const page = await renderAt("/ciencia" + lang);
    expect(page.querySelector("#adn h2")?.textContent).toContain(
      lang ? "doesn’t necessarily mean" : "no implica necesariamente un parentesco",
    );
    const scope = page.querySelector("#adn .reply")?.textContent;
    expect(scope).toContain(lang ? "share known ancestors" : "comparten antepasados conocidos");
    expect(scope).toContain(lang ? "yet to be documented" : "todavía no se han documentado");
    expect(scope).toContain(lang ? "no proof that every" : "no se ha demostrado");
    const origin = page.querySelector("#adn #origen-del-apellido")!;
    expect(origin.querySelector("figure .over")?.textContent).toBe(
      lang ? "Hypothetical example" : "Ejemplo hipotético",
    );
    expect(origin.querySelector("figure h3")?.textContent).toContain("500");
    expect([...origin.querySelectorAll("figure li")].map((item) => item.textContent)).toEqual(
      lang
        ? ["Philippines", "Argentina", "Chile", "Mexico"]
        : ["Filipinas", "Argentina", "Chile", "México"],
    );
    expect(origin.querySelector("figcaption")?.textContent).toContain(
      lang ? "does not depict a documented" : "no representa una ruta migratoria documentada",
    );
    expect(origin.textContent).toContain(lang ? "independently" : "de forma independiente");
    expect(origin.textContent).toContain(
      lang ? "cannot establish or rule out" : "no se puede confirmar ni descartar",
    );
    expect(origin.querySelector('a[href*="/paises/chile"][href$="#arbol"]')).toBeTruthy();
    expect(origin.querySelector('a[href$="#apellido-y-adn"]')).toBeTruthy();
  }
});

it("explains common ancestors and the dates of the four branches in both languages", async () => {
  for (const lang of ["", "?lang=en"]) {
    const page = await renderAt("/ciencia" + lang);
    expect(page.getElementById("por-que-y")?.textContent).toContain(
      lang ? "common ancestors" : "antepasados comunes",
    );
    expect(page.getElementById("adn")?.textContent).toContain(
      lang ? "The Villarino surname does not indicate" : "El apellido Villarino no indica",
    );
    expect(page.querySelectorAll("#marcadores .marker-choices button")).toHaveLength(4);
    const ages = page.querySelector(".marker-choices")?.textContent?.replace(/[.,]/g, "") ?? "";
    for (const year of ["73000", "57400", "38600", "2000", "3000"]) expect(ages).toContain(year);
    for (const id of ["PMC6707464", "PMC4524485", "s41598-017-16271-y"]) {
      expect(page.querySelector('#marcadores a[href*="' + id + '"]')).toBeTruthy();
    }
    expect(page.querySelectorAll("#milenio .generation-dots i")).toHaveLength(33);
    expect(page.querySelector("#csv .lookup")).toBeTruthy();
    expect(page.querySelector(".getcsv a")?.getAttribute("href")).toContain("PhyloTree_Y_SNP.csv");
  }
});
