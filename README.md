[![Los Villarino — a bilingual archive covering ten countries, by Gonzalo Villarino, PhD](docs/archive.svg)](https://los-villarino.lovable.app/?lang=en)

# Los Villarino

**[Explore in English](https://los-villarino.lovable.app/?lang=en) · [Explorar en español](https://los-villarino.lovable.app/) · [Scientific portfolio](https://gonzalovillarino.com/)**

What can a surname reveal about a family? In a Galician will from 1175, *Villarino* names a place. In a document from 1275, it appears in a person's name. Can either record tell a modern Villarino who their ancestors were?

This bilingual web application lets readers inspect the evidence themselves. It brings together **465 entries in a source index, 391 contemporary profiles and a 50-slide gallery with 48 images and two direct record links** across ten countries. A separate science section explores one paternal line.

Designed and curated by [Gonzalo Hernan Villarino Pizarro, PhD](https://gonzalovillarino.com/). He led the research, interaction design and scientific interpretation, with AI-assisted development using Lovable and Codex.

## Compare a surname with Villarino

[Search 444,623 spellings across ten countries](https://los-villarino.lovable.app/estadisticas?lang=en#grafico). The comparison combines three national censuses, provincial subtotals for Argentina and selected 2014 estimates for six countries. Visitors can inspect paired bars, check the coverage for each country and download their comparison as an English CSV. Search runs locally in the browser.

The [data notes](analysis/surname-search.md) explain the different counting rules and missing values. A [Python builder](analysis/build_surname_extension.py) verifies the frozen inputs and generates a compressed index. The [TypeScript lookup](src/lib/surnameLookup.ts) handles country-specific matching, including Spain’s distinction between Muñoz and Munoz.

## Reproducible data analysis

[Open the interactive charts](https://los-villarino.lovable.app/estadisticas?lang=en#grafico) · [Download the frozen CSV](public/data/forebears-2014-v1.csv) · [Read the methods](analysis/README.md) · [Offline study bundle](public/data/forebears-2014-v1.zip)

How much does the choice of countries change a comparison? The ten archive countries account for 97.8% of the worldwide Villarino estimate and only 0.15% of the Wang estimate. Including China raises coverage for Wang to 98.71%. The [sensitivity analysis](https://los-villarino.lovable.app/estadisticas?lang=en#analisis) lets readers switch between the two sets.

- [Python](analysis/analyze.py) checks the versioned 2014 Forebears input and computes concentration, effective numbers of places and pairwise geographic overlap. Run `python3 analysis/analyze.py --check` to verify the saved results without a network connection.
- [R and ggplot2](analysis/plot.R) generate the figure and convert the charts to Plotly traces. The [React component](src/components/archive/InteractiveGgplot.tsx) supports hover, touch, series selection and two axis scales. An HTML table provides the same values.
- [Validation tests](src/test/statistics.test.ts) compare the chart layers with the study data and independently recompute distribution overlap.

[![Five surnames across eleven countries, 2014 estimates on a logarithmic scale](public/data/forebears-2014-v1.svg)](https://los-villarino.lovable.app/estadisticas?lang=en#grafico)

## Explore the application

| Try it live | How it works |
| --- | --- |
| [Compare the earliest records](https://los-villarino.lovable.app/?lang=en#origenes) | Follow a date to its original source and return to the same point on the timeline. [Navigation tests](src/test/navigation.test.tsx) check both languages. |
| [Explore the map](https://los-villarino.lovable.app/?lang=en#rutas) | The [interactive SVG atlas](src/components/archive/Atlas.tsx) distinguishes documented places from proposed connections. The map above uses the same [geographic data](src/data/worldmap.json). |
| [Search the archive](https://los-villarino.lovable.app/?lang=en#nombres) | Try **Hernán** and **Hernan**. The [search logic](src/lib/profiles.ts) handles accents and distinguishes a person's own name from a mention in another biography. |
| [Open a gallery image](https://los-villarino.lovable.app/?lang=en&slide=12#villarino-en-el-mapa) | The [gallery](src/components/archive/PlaceStories.tsx) supports shareable slides, manual controls and reduced motion. Each image leads to a country entry and a credit. |
| [Look up a Y chromosome marker](https://los-villarino.lovable.app/ciencia?lang=en#csv) | Enter **M183**, **Page33** or **rs2032600**. The [lookup tool](src/routes/ciencia.tsx) resolves all three to the same row in an English reference table. |

## Community contributions

The [bilingual suggestion form](src/components/archive/SuggestionForm.tsx) collects a name, country and public source. A [private review queue](workers/suggestions.md) separates editorial approval from publication. The reader map has its own database.

## Scientific scope

The [case study](https://los-villarino.lovable.app/ciencia?lang=en#marcadores) uses selected results from one participant's 2015 genotyping test. Three sites have reported calls. A fourth, M145, illustrates an inferred ancestral branch. The [759-row CSV](public/data/PhyloTree_Y_SNP.csv) is a marker reference based on [PhyloTree Y](https://phylotree.org/Y/marker_list.htm), separate from the participant's data.

A shared Y chromosome branch can predate a surname by many generations. This single example cannot establish a recent common ancestor for everyone named Villarino. The [thought experiment](https://los-villarino.lovable.app/ciencia?lang=en#milenio) explains what additional evidence would help.

## Run locally

Built with TypeScript, React 19, TanStack Start and Router, Tailwind CSS, Vite and Vitest. Use Node.js 24 and npm 11.

```sh
git clone https://github.com/Gonzalo-Villarino/los-villarino-web.git
cd los-villarino-web
npm ci
npm run dev -- --host 127.0.0.1 --port 5186
```

Open [the local English edition](http://127.0.0.1:5186/?lang=en). No API key or account is required. Local builds and previews can read the [reader map](https://los-villarino.lovable.app/?lang=en#visitas) without adding dots.

The [Cloudflare Worker](workers/reader-countries.ts) uses a [D1 table](workers/countries.sql) with one two-letter code per country or territory. The initial three countries come from the archive’s Lovable Analytics report checked on 26 December 2026. On the published site, an empty request lets Cloudflare estimate the country. The map stores no IP addresses, individual records, timestamps or counts. The [client](src/lib/readerUpdates.ts) respects Do Not Track and Global Privacy Control and refreshes the map every minute while it is in view.

- `npm run check` runs TypeScript checks, the [test suite](src/test) and the production build.
- `npm run lint` checks the source with ESLint.
- [Routes](src/routes) render server-side. [Bilingual content](src/data) and [language selection](src/lib/i18n.ts) are separate from the [interactive components](src/components/archive).

## Sources and reuse

This repository is a public snapshot of the application. Photographs and document scans load from the live archive or their original publishers and require internet access. The [source index](https://los-villarino.lovable.app/documentos?lang=en) links to the records and publications. Map geometry is based on [Natural Earth](https://www.naturalearthdata.com/). Third-party materials retain their respective rights and terms of use.
