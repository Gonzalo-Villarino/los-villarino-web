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
    expect(note?.textContent).toContain(
      query
        ? "Sharing the Villarino surname does not necessarily imply a genealogical relationship or a common family origin."
        : "Compartir el apellido Villarino no implica necesariamente un parentesco genealógico ni un origen familiar común.",
    );
    expect(note?.nextElementSibling?.classList.contains("actions")).toBe(true);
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

it("explains common ancestors and the dates of the four branches in both languages", async () => {
  for (const lang of ["", "?lang=en"]) {
    const page = await renderAt("/ciencia" + lang);
    expect(page.querySelector("#adn h2")?.textContent).toContain(
      lang ? "does not prove kinship" : "no demuestra parentesco",
    );
    const scope = page.querySelector("#adn .reply")?.textContent;
    expect(scope).toContain(lang ? "common ancestor" : "antepasado común");
    expect(scope).toContain(
      lang ? "cannot establish or rule out" : "no se puede confirmar ni descartar",
    );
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
