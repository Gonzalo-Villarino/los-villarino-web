import { gallery } from "@/data/gallery";
import { markers } from "@/data/markers";
import { editor } from "@/data/editor";
import science from "@/data/science.json";
import { profilesByName, profilesFor } from "@/lib/profiles";
import { stops } from "@/data/place-stories";
import { firstNames } from "@/lib/nameRanking";
import { expect, describe, it } from "vitest";
import { readFileSync } from "node:fs";
import hostedImages from "@/data/hosted-images.json";
import { COUNTRIES, artwork, documents, home, imageSizes, imageUrl, world } from "@/data";
import { countryData } from "@/data/countries";
import { pick } from "@/lib/i18n";

describe("Villarino archive", () => {
  it("presents sourced profiles across ten countries", () => {
    expect(new Set(home.siglo.profiles.map((p) => p.id)).size).toBe(home.siglo.profiles.length);
    expect(home.siglo.profiles.length).toBeGreaterThanOrEqual(391);
    for (const { slug } of COUNTRIES) {
      expect(world.countries[slug].d).toBeTruthy();
      expect(countryData[slug].blocks.length).toBeGreaterThan(0);
      const group = home.siglo.profiles.filter((x) => x.id.split("-")[1] === slug);
      expect(group.length).toBeGreaterThanOrEqual(4);
      for (const p of group) {
        expect(p).toBeDefined();
        expect(p.links[0]?.url).toMatch(/^https:/);
        expect(pick(p.text[0], "en")).not.toBe(pick(p.text[0], "es"));
        expect(pick(p.name, "es")).toContain("Villarino");
        expect(documents.some((d) => d.url === p.links[0]?.url)).toBe(true);
      }
    }
  });
  it("retains the three early records and their distinct evidence types", () => {
    expect(home.records.map((x) => x.year)).toEqual(["1175", "1275", "1321"]);
    expect(pick(home.records[0]?.kind, "en")).toBe("Place name");
    expect(home.records[1]?.title).toBe("Pedro Lopez de Villarino");
    expect(pick(home.records[1]?.note, "en")).toContain("Uncertain usage");
    expect(pick(home.map.note, "en")).toContain("No common ancestor");
  });
  it("uses public archival images and secure source links", () => {
    expect(documents.length).toBeGreaterThanOrEqual(143);
    for (const doc of documents) {
      expect(doc.url).toMatch(/^https:/);
      if (doc.image) expect(artwork[doc.image]).toBeDefined();
    }
    const photoHosts: Record<string, string> = {
      "villarino-aires": "www.villarinodelosaires.es",
      "entrada-villarino": "ontheroadin.com",
      "bar-villarino": "media.riotur.rio",
    };
    for (const [key, item] of Object.entries(artwork)) {
      for (const img of item.imgs) {
        if (photoHosts[key]) {
          expect(new URL(imageUrl(img)).origin).toBe("https://" + photoHosts[key]);
        } else {
          expect(hostedImages).toContain(img);
          expect(imageUrl(img)).toBe(
            "https://los-villarino.lovable.app/images/" + encodeURIComponent(img),
          );
        }
      }
    }
  });
  it("retains the full English reference file", () => {
    const records = readFileSync("public/data/PhyloTree_Y_SNP.csv", "utf8").trim().split(/\r?\n/g);
    expect(records[0]).toMatch(/^marker,aliases,rs_id,/);
    expect(records).toHaveLength(760);
    expect(records.every((s) => s.split(",").length === 8)).toBe(true);
  });
});

it("ranks explicit directory counts, retaining ties and unranked entries", () => {
  expect(firstNames.length).toBe(1500);
  expect(firstNames.filter((x) => x.rank === null)).toHaveLength(328);
  expect(firstNames.find((x) => x.key === "gonzalo")?.count).toBe(3);
  expect(firstNames.find((x) => x.key === "hernan")?.count).toBe(2);
  expect(firstNames.find((x) => x.key === "maria")?.rank).toBe(1);
  for (const v of firstNames.filter((x) => x.rank))
    expect(v.rank).toBe(1 + firstNames.filter((y) => (y.count ?? 0) > v.count!).length);
});
it("distinguishes 23andMe maps from regional context", () => {
  for (const key of ["m145", "m96"]) expect(artwork["map" + key]).toBeDefined();
  for (const key of ["m215", "m183"]) expect(artwork["map" + key]).toBeUndefined();
  for (const key of ["m145", "m96", "m215", "m183"]) expect(artwork["snp" + key]).toBeDefined();
  expect(home.places.map((x) => x.title).slice(0, 3)).toEqual([
    "Bembibre",
    "Buenos Aires",
    "Santiago",
  ]);
  expect(home.places[1]?.refs[1]?.l.url).toContain("FJ1N-5JG");
});
it("matches the dated worldwide highlights to the published country estimates", () => {
  const list = home.surname.bars;
  expect(list.reduce((n, c) => n + c.n, 0)).toEqual(11166);
  expect(list[0]).toEqual({ slug: "filipinas", n: 5232 });
  expect(Math.round((list[0]!.n * 100) / 11417)).toEqual(46);
  expect(list.slice(1, 4).reduce((n, c) => n + c.n, 0)).toEqual(4694);
  expect(2026 - Number(home.records[2]!.year)).toBe(705);
});

it("finds second surnames and hyphenated names with or without accents and punctuation", () => {
  for (const query of ["Saavedra", "Villarino Saavedra"]) {
    expect(
      profilesByName(query)
        .map((m) => m.profile.id)
        .sort(),
    ).toEqual(["xxi-chile-nicolas-saavedra", "xxi-espana-barbara-saavedra"]);
  }
  for (const [slug, query, fullName] of [
    ["chile", "nicolas saavedra villarino", "Nicolás Andrés Saavedra Villarino"],
    ["espana", "barbara saavedra", "Bárbara Saavedra Villarino"],
    ["filipinas", "Toting Villarino", "Cheryl Toting-Villarino"],
    ["eeuu", "garcia-villarino miguel", "Miguel García-Villarino"],
  ] as const) {
    const found = profilesFor(slug, query);
    expect(found.map((p) => p.name)).toEqual([fullName]);
    expect(profilesByName(query).map((m) => m.profile.name)).toEqual([fullName]);
    expect(documents.filter((d) => d.entry?.hash === found[0]?.id).map((d) => d.url)).toEqual(
      found[0]!.links.map((l) => l.url),
    );
  }
});

it("finds names across countries and keeps the source for each country with its own profile", () => {
  for (const [query, id] of [
    ["Eraso Villarino", "xxi-argentina-ema-eraso"],
    ["Andres Villarino Cabrera", "xxi-uruguay-andres-cabrera"],
    ["Liz Alvarado", "xxi-peru-liz-alvarado"],
    ["Inti Meza", "xxi-mexico-inti-meza"],
    ["Inocencio de Pina", "xxi-brasil-matheus-pina"],
    ["Giron Villarino", "xxi-cuba-iracema-giron"],
    ["Alberto Saez", "xxi-espana-alberto-saez"],
    ["Nicolas Francisco", "xxi-eeuu-nicolas-francisco"],
    ["Rofe", "xxi-filipinas-rofe"],
  ] as const) {
    const matches = profilesByName(query);
    expect(matches.map((m) => m.profile.id)).toEqual([id]);
    const { slug, profile } = matches[0]!;
    expect(profilesFor(slug, query)).toContain(profile);
    expect(
      documents.filter((d) => d.entry?.hash === id && d.entry.slug === slug).map((d) => d.url),
    ).toEqual(profile.links.map((l) => l.url));
  }
});

it("distinguishes the Chilean entries from similar names in Argentina and Cuba", () => {
  for (const query of ["Henríquez", "Henriquez Villarino"]) {
    expect(profilesFor("chile", query).map((p) => p.name)).toEqual([
      "Cristóbal Henríquez Villarino",
      "Macarena Henríquez Villarino",
      "María Paz Henríquez Villarino",
      "René Sebastián Henríquez Villarino",
    ]);
  }
  for (const query of ["Sebastián", "Sebastian Villarino"]) {
    expect(
      profilesByName(query)
        .map(({ slug }) => slug)
        .sort(),
    ).toEqual(["argentina", "argentina", "chile", "cuba"]);
    expect(profilesFor("chile", query)[0]?.name).toBe("René Sebastián Henríquez Villarino");
  }
  expect(profilesFor("chile", "macarena")).toHaveLength(2);
  expect(
    profilesByName("Elvira")
      .map(({ slug }) => slug)
      .sort(),
  ).toEqual(["argentina", "chile"]);
  expect(profilesByName("elvira garcia")[0]?.profile.name).toBe("Elvira Villarino García");
});

it("links each Philippine profile to a searchable name and its own source record", () => {
  const group = profilesFor("filipinas");
  expect(group.length).toBeGreaterThanOrEqual(100);
  expect(new Set(group.map((p) => p.name)).size).toBe(group.length);
  for (const profile of group) {
    const name = pick(profile.name, "en");
    expect(name).toMatch(/[ -]Villarino(?: Jr\.)?$/);
    expect(profilesByName(name).some((match) => match.profile.id === profile.id)).toBe(true);
    expect(documents.find((d) => d.entry?.hash === profile.id)).toMatchObject({
      country: "Filipinas",
      entry: { to: "country", slug: "filipinas" },
      title: profile.name,
      url: profile.links[0]?.url,
    });
  }
  expect(profilesFor("filipinas", "Pony Ride").map((p) => p.name)).toEqual(["Dindin P. Villarino"]);
  expect(profilesFor("filipinas", "bibliotecas digitales")[0]?.name).toBe("Jayson Villarino");
  expect(profilesFor("filipinas", "shoe drive")[0]?.name).toBe("Beverly Garcisto Villarino");
  expect(profilesFor("filipinas", "Joel")).toHaveLength(2);
});

it("keeps country searches separate and distinguishes namesakes", () => {
  expect(profilesFor("chile", "villarino javiera").map((p) => p.id)).toEqual(["xxi-chile-javiera"]);
  expect(profilesFor("chile", "joaquin villarino").length).toBe(3);
  expect(
    profilesFor("argentina", "gonzalo villarino")
      .map((p) => p.id)
      .sort(),
  ).toEqual(["xxi-argentina-gonzalo", "xxi-argentina-gonzalo-contabilidad"]);
  expect(profilesFor("argentina", "marcelo").length).toBe(1);
  expect(profilesFor("peru", "liliana").length).toBe(1);
  expect(profilesFor("argentina", "javiera")).toHaveLength(0);
  expect(profilesFor("chile", "hernan herreria")).toHaveLength(1);
  expect(profilesFor("argentina", "sebastian").map((p) => p.name)).toEqual([
    "Sebastián Horacio Villarino",
    "Sebastian Javier Villarino",
  ]);
});
it("keeps public profiles and the offline family edition separate", () => {
  const txt = JSON.stringify(home.siglo);
  expect(txt).not.toMatch(
    /posesiones|\bherencia|legales\.cooperativa|data-key|inheritance|23andMe/i,
  );
  expect(artwork["lago-villarino"]?.url).toContain("Lago_Villarino");
});

it("keeps the photograph separate from the earlier satellite view", () => {
  const photo = documents.find((d) => d.image === "lago-villarino");
  expect(photo?.year).toBe("2017");
  expect(photo?.url).toBe(artwork["lago-villarino"]?.url);
  expect(documents.some((d) => d.year === "2013" && d.url.includes("landsat-8"))).toBe(true);
});

it("finds profiles across countries even when the ranking has no entry", () => {
  expect(firstNames.some((row) => row.key === "javiera")).toBe(false);
  for (const q of ["javiera", "JAVIERA Villarino", "Villarino, Javiera"]) {
    expect(profilesByName(q).map(({ slug, profile }) => [slug, profile.id])).toEqual([
      ["chile", "xxi-chile-javiera"],
    ]);
  }
  // A partial query may also match Javier. An exact given name still isolates Javiera.
  expect(
    profilesByName("  Javi  ")
      .map(({ profile }) => profile.id)
      .sort(),
  ).toEqual([
    "xxi-argentina-javier-villarino",
    "xxi-argentina-sebastian-javier-villarino",
    "xxi-chile-javiera",
    "xxi-espana-javier-calvo-villarino",
    "xxi-mexico-javier-villarino",
  ]);
  expect(profilesByName("gonzalo").filter((x) => x.slug === "argentina")).toHaveLength(2);
  expect(profilesByName("hernan herreria")[0]?.profile.id).toBe("xxi-chile-hernan");
  expect(profilesByName("Las Torres Patagonia")).toHaveLength(0);
  expect(profilesByName(" ")).toHaveLength(0);
  for (const p of home.siglo.profiles)
    expect(profilesByName(pick(p.name, "es")).some((x) => x.profile.id === p.id)).toBe(true);
});
it("keeps a distinct credited picture and story for each gallery choice", () => {
  expect(stops.length).toBe(6);
  expect(new Set(stops.map((s) => artwork[s.photo]?.imgs[0])).size).toBe(6);
  for (const s of stops) {
    const art = artwork[s.photo]!;
    expect(imageSizes[art.imgs[0]!]?.length).toBe(2);
    expect(art.url).toMatch(/^https:/);
    expect(s.credit).toBeTruthy();
    expect(JSON.stringify(countryData[s.slug])).toContain('"' + s.hash + '"');
  }
});

it("lists Gonzalo Pizarro once in Chile without changing the separate ranking", () => {
  const id = "xxi-chile-gonzalo-pizarro";
  for (const query of [
    "Gonzalo",
    "Gonzalo Villarino",
    "GONZALO HERNÁN VILLARINO PIZARRO",
    "Pizarro",
    editor.name,
  ]) {
    const found = profilesByName(query).filter((x) => x.profile.id === id);
    expect(found).toHaveLength(1);
    expect(found[0]?.slug).toBe("chile");
  }
  expect(profilesByName("Gonzalo")).toHaveLength(5);
  expect(profilesFor("chile", "Gonzalo")).toHaveLength(2);
  expect(firstNames.find((n) => n.key === "gonzalo")?.count).toBe(3);
  const profileSources = [
    editor.url,
    "https://hdl.handle.net/1813/38983",
    "https://frankslab.wordpress.ncsu.edu/people/#:~:text=Gonzalo%20Villarino",
    "https://jacob-lab.yale.edu/jacob-lab#:~:text=Gonzalo%20Villarino",
  ];
  expect(documents.filter((doc) => doc.entry?.hash === id).map((doc) => doc.url)).toEqual(
    profileSources,
  );
  const card = profilesFor("chile", "Pizarro")[0]!;
  expect(card.links.map((link) => link.url)).toEqual([
    ...profileSources,
    "https://busch.salk.edu/people/#:~:text=Gonzalo%20Villarino",
    "https://scholar.google.com/citations?user=gQGmMqwAAAAJ&hl=en",
  ]);
  expect(card.name + ", " + card.degree).toBe(editor.name);
  for (const lang of ["es", "en"] as const) {
    const bio = [card.over, ...card.text].map((v) => pick(v, lang)).join(" ");
    expect(bio).not.toMatch(/vegetal|plant biologist|Franks|Jacob/i);
    expect(card.links.slice(1).map((link) => pick(link.label, lang))).toEqual([
      "Cornell",
      "NCSU",
      "Yale",
      "Salk Institute",
      "Google Scholar",
    ]);
    for (const institution of [
      "PUCV",
      "Cornell",
      "North Carolina State University",
      "Yale",
      "Salk Institute for Biological Studies",
    ])
      expect(bio).toContain(institution);
  }
});

it("distinguishes a first name from a middle name and similar longer names", () => {
  for (const query of ["Hernán", "HERNAN", "Hernán Villarino", "Villarino, Hernán"]) {
    expect(profilesByName(query).map((m) => m.profile.id)).toEqual(["xxi-chile-hernan"]);
    expect(profilesFor("chile", query).map((p) => p.id)).toEqual(["xxi-chile-hernan"]);
    expect(profilesFor("uruguay", query)).toHaveLength(0);
  }
  expect(profilesByName("Hernando")[0]?.profile.id).toBe("xxi-uruguay");
  expect(profilesByName("Gonzalo Hernan")[0]?.profile.id).toBe("xxi-chile-gonzalo-pizarro");
});

it("identifies the 2015 test and tells readers about omissions in each language", () => {
  const scienceText = JSON.stringify(science.blocks);
  expect(scienceText).toContain("Gonzalo Hernan Villarino Pizarro");
  expect(scienceText).toContain('"No genotipado","Not genotyped"');
  expect(scienceText).not.toContain('"No call"');
  expect(scienceText).toContain("cuenta que se hizo la prueba de ADN de 23andMe en 2015");
  expect(scienceText).toContain("says he took the 23andMe DNA test in 2015");
  for (const lang of ["es", "en"] as const) {
    expect(pick(artwork["resultado"]?.note, lang)).toContain("2015");
    expect(pick(home.siglo_lead, lang)).toContain(
      lang === "es" ? "faltan nombres" : "names are missing",
    );
  }
});

it("accounts for Hernán plus nine siblings without asserting undocumented filiations", () => {
  const text = JSON.stringify(countryData.chile.blocks);
  expect(text.match(/"key":"sis[0-9]+"/g)).toHaveLength(4);
  expect(text.match(/"c":"remembered-sibling"/g)).toHaveLength(1);
  expect(text).toContain("Sergio Villarino");
  expect(text).toContain("knew Sergio personally");
  expect(text.match(/"c":"unknown-sibling"/g)).toHaveLength(4);
  expect(text).toContain("tuvo nueve hermanos");
  expect(text).toContain("had nine siblings");
});

it("keeps the two California profiles consistent with the atlas date range", () => {
  const sanDiego = home.places.find(({ slug }) => slug === "eeuu");
  expect(sanDiego?.over).toBe("1912–2004 · San Diego");
  for (const lang of ["es", "en"] as const) {
    for (const doc of documents.filter(
      (d) => d.cite === "FamilySearch · L2WW-MM9" || d.cite === "FamilySearch · L2WW-WCL",
    )) {
      expect(pick(sanDiego?.text, lang)).toContain(doc.year);
    }
  }
});
it("uses the dated catalogue entry in Uruguay and keeps the map identification open", () => {
  const page = JSON.stringify(countryData.uruguay);
  expect(documents.find((d) => d.image === "montevideo1774")?.url).toBe(
    artwork["montevideo1774"]?.url,
  );
  expect(page).toContain("Torres Lanzas");
  expect(page).toContain("Was it the same map?");
  expect(page).not.toContain("edicto");
  expect(hostedImages).toContain(artwork["montevideo1774"]!.imgs[0]);
});

it("distinguishes an inferred upstream branch from the three typed sites", () => {
  expect(markers.map((m) => m.name)).toEqual(["DE-M145", "E-M96", "E-M215", "E-M183"]);
  expect(markers.filter((m) => !m.call).map((m) => m.key)).toEqual(["m145"]);
  const rows = readFileSync("public/data/PhyloTree_Y_SNP.csv", "utf8")
    .trim()
    .split(/\r?\n/)
    .map((r) => r.split(","));
  for (const marker of markers) {
    const id = marker.name.split("-")[1];
    const reference = rows.find((row) => row[0] === id);
    expect(reference).toBeDefined();
    if (marker.call) expect(reference?.[5]?.split(">")[1]).toEqual(marker.call);
  }
});

it("gives all ten countries five distinct sourced slides, one per round", () => {
  expect(gallery).toHaveLength(50);
  const pictures = gallery.filter((slide) => slide.file);
  expect(pictures).toHaveLength(48);
  expect(new Set(pictures.map((s) => s.file)).size).toBe(48);
  expect(gallery.filter((s) => s.record).map((s) => s.record)).toEqual(["naga1928", "merced1789"]);
  expect(gallery[0]?.photo).not.toBe("lago-villarino");
  for (let i = 0; i < gallery.length; i += 10) {
    expect(new Set(gallery.slice(i, i + 10).map((s) => s.slug))).toEqual(
      new Set(COUNTRIES.map((c) => c.slug)),
    );
  }
  const javiera = gallery.find((s) => s.hash === "xxi-chile-javiera")!;
  expect(javiera.file).toContain("lastorres.com/");
  expect(String(javiera.caption)).toContain("Juan López");
  expect(String(javiera.caption)).toContain("Javiera Villarino");
  for (const item of gallery) {
    expect(item.source).toMatch(/^https:\/\//);
    if (item.file && !item.file.startsWith("https://")) expect(hostedImages).toContain(item.file);
    if (item.license) expect(item.license.url).toContain("https://creativecommons.org/licenses/");
    for (const field of [item.caption, item.line, item.name, item.credit]) {
      for (const lang of ["es", "en"] as const)
        expect(pick(field, lang).trim().length).toBeGreaterThan(0);
    }
    if (item.hash.startsWith("xxi-")) {
      const author = home.siglo.profiles.find((p) => p.id === item.hash);
      expect(author?.name).toEqual(item.name);
    }
  }
});
