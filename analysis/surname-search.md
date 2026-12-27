# Comparing surnames across ten countries

[Try the bilingual search](https://los-villarino.lovable.app/estadisticas?lang=en#grafico) · [Frozen index v2](../public/data/surnames-v2.tsv.gz) · [Build script](build_surname_extension.py) · [Tests](../src/test/surname-lookup.test.ts)

Version 2 combines **444,623 distinct spellings**. A spelling can occur in several countries. Each result pairs Villarino with the requested name within one source and year. The browser downloads the same static index on the first search regardless of the input. The search term stays on the device.

## Reading the results

The first three columns retain the national census tables described below. Argentina adds provincial subtotals. The final six columns contain selected estimates. The provider, year, lookup spelling, number of searchable spellings and source links accompany each row in the English CSV. An empty comparison field with the status `Not listed` means no count was available in that selection. It cannot establish absence in the population.

| Additional source | Year | Spellings in this index | Villarino | Measure |
| --- | --- | ---: | ---: | --- |
| [Argentina, RENAPER](https://www.datos.gob.ar/dataset/renaper-distribucion-apellidos-argentina/archivo/renaper_2.3) | 2021 | 136,770 | 1,398 | Sum of published provincial rows |
| [Uruguay, Forebears](https://forebears.io/uruguay/surnames) | 2014 | 204 | 174 | Estimated bearers |
| [Mexico, Forebears](https://forebears.io/mexico/surnames) | 2014 | 204 | 1,175 | Estimated bearers |
| [Chile, Forebears](https://forebears.io/chile/surnames) | 2014 | 203 | 74 | Estimated bearers |
| [Peru, Forebears](https://forebears.io/peru/surnames) | 2014 | 203 | 134 | Estimated bearers |
| [Cuba, Forebears](https://forebears.io/cuba/surnames) | 2014 | 204 | 124 | Estimated bearers |
| [Philippines, Forebears](https://forebears.io/philippines/surnames) | 2014 | 204 | 5,232 | Estimated bearers |

### Argentina

The input is a [versioned copy of the December 2021 RENAPER table](https://github.com/bmauriciob/dataBase/blob/330ac62bbbf148936e27c568198af89df6c625b5/apellidos_cantidad_personas_provincia.csv). Credit goes to Dirección Nacional de Población, RENAPER, [Datos Argentina](https://www.datos.gob.ar/dataset/renaper-distribucion-apellidos-argentina) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The builder filters out 32 malformed or unsupported spellings with irregular spacing or punctuation. It sums the remaining rows by exact spelling. Argentina uses the exact uppercase spelling where present, then the Spanish lookup key. MÜLLER and MULLER have separate rows.

The source omits small provincial counts. Its description specifies more than ten bearers, although some published rows contain exactly ten. The index keeps these rows. A further 3,121 surname and jurisdiction combinations have repeated entries in the city of Buenos Aires. The published rows are added as given. The sum cannot be interpreted as a national count of unique people.

Each Villarino jurisdiction has one published row. Buenos Aires Province (908), Buenos Aires City (204), Santa Fe (102), Río Negro (44), Córdoba (43), Entre Ríos (43), Neuquén (24), Chubut (18) and San Luis (12) sum to **1,398**. The earlier [2014 estimate of 1,691](https://forebears.io/surnames/villarino) uses a different method. Comparing these two values cannot establish a population trend.

### Selected country estimates

The [frozen comparison matrix](selected-estimates-2014.csv) contains 1,200 selected numeric values across 517 spellings from the six country tables above. Candidate spellings came from the 500 highest counts in each of the first four sources plus regional examples and compound surnames. For each country, the first 200 matching spellings in the country table were retained. This selection favors common spellings shared across sources. It cannot measure national surname diversity or relative search coverage.

The [original five-surname data](../public/data/forebears-2014-v1.csv) supply the estimates for Villarino, Garcia, Pizarro, Smith and Wang. The builder checks every overlap before adding missing entries. See the [Forebears methodology](https://forebears.io/about/name-distribution-and-demographics). Future revisions of online sources do not silently change this snapshot.

## Reproducing version 2

Python 3.10 or later and the standard library are sufficient. From the repository root, use the pinned input below or an identical local copy. The builder verifies all four input digests before writing the index and [coverage metadata](../src/data/surname-coverage-v2.json).

```sh
curl -fL https://raw.githubusercontent.com/bmauriciob/dataBase/330ac62bbbf148936e27c568198af89df6c625b5/apellidos_cantidad_personas_provincia.csv -o /tmp/renaper-2021.csv
python3 analysis/build_surname_extension.py /tmp/renaper-2021.csv
gzip -dc public/data/surnames-v2.tsv.gz | shasum -a 256
# fa88fe81282c865e9a2058fc42ca5ddbfec62117611eb2c8b9db1d28ae7b04f9
npm test
```

## Original three census tables

[Frozen v1 index](../public/data/surnames-v1.tsv.gz) · [Original build script](build_surname_index.py)

Version 1 contains 372,032 distinct spellings. These three columns are preserved in version 2.

| National table | Reference date | Published spellings used | Villarino | Count definition |
| --- | --- | ---: | ---: | --- |
| [Spain, Instituto Nacional de Estadística](https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177009&idp=1254735572981&menu=resultados) | 1 January 2025 | 86,512 | 1,681 | Residents with this first surname, from the annual population census. Both frequency bands in the [INE workbook](https://www.ine.es/daco/daco42/nombyapel/apellidos_frecuencia.xls) are used, starting at 20 people. |
| [Brazil, IBGE, Nomes no Brasil](https://censo2022.ibge.gov.br/nomes/) | 2022 | 201,601 | 169 | People with a given surname component in any position, starting at 20 people. The [national API](https://servicodados.ibge.gov.br/api/v3/nomes/2022/localidade/BR/ranking/sobrenome) was compiled by [lonaivdev-cell](https://github.com/lonaivdev-cell/nomes-ibge/tree/0a1697d6a365d59c1e8e2c65f92f945c5539f05d). Only the token and national surname frequency from that [versioned CSV](https://raw.githubusercontent.com/lonaivdev-cell/nomes-ibge/0a1697d6a365d59c1e8e2c65f92f945c5539f05d/dados_nomes/nomes_por_uf.csv) enter this index. |
| [United States, U.S. Census Bureau](https://www.census.gov/topics/population/genealogy/data/2020_names.html) | 2020 | 156,621 | 490 | Last names occurring at least 100 times on census returns. Published counts reflect disclosure protection and can fall below 100. The [workbook](https://www2.census.gov/topics/genealogy/2020surnames/Names2020_LastNames_RaceHispanic.xlsx) supplies last name and frequency. The residual category and demographic breakdowns are excluded. |

These counts use different years, population sizes and rules for compound surnames. Compare the two names within a row. Summing the three columns would produce a misleading world estimate. The separate [Forebears 2014 study](README.md) uses the original five spellings and eleven comparison countries. Its results and downloadable bundle stay fixed.

## Matching and interpretation

The [lookup](../src/lib/surnameLookup.ts) trims whitespace, normalizes punctuation and letter case, then searches for a single key per country. It uses a binary search of the sorted national index. It never approximates an absent count.

- Spanish keys retain Ñ and Ç, spaces and apostrophes. For example, Muñoz and Munoz have different counts in Spain.
- The Brazilian and U.S. keys use plain letters. The browser removes diacritics, apostrophes and middle dots. It also removes spaces and hyphens for the U.S. lookup. Brazilian compound names are never split into separate matches or summed.
- The displayed spelling identifies the actual row used. A normalized spelling can represent multiple forms of a name. A shared spelling alone cannot establish ancestry.
- An empty cell indicates no published match. Coverage thresholds, spelling differences and local naming rules can all cause gaps. The CSV preserves empty values and includes each search key, year, counting rule, provider and source URL.

## Reproducing version 1

The committed compressed TSV is sufficient to repeat a search offline. Its header lists the country and year of each count column. To check the uncompressed bytes on macOS, run the following command from the repository root.

```sh
gzip -dc public/data/surnames-v1.tsv.gz | shasum -a 256
# 97f11ca478d2705179b8933d8beb0663980ba2b59a9ba9c8430028a2cab6c7c8
```

To rebuild from the three original downloads linked above, use Python 3.10 or later with xlrd 2.0.2 and openpyxl 3.1.5.

```sh
python3 analysis/build_surname_index.py apellidos_frecuencia.xls nomes_por_uf.csv Names2020_LastNames_RaceHispanic.xlsx
npm test
```

The builder checks each input digest, rejects duplicates and verifies each national coverage total and Villarino count. Publishers may replace the files at their original URLs. If a source changes, preserve the existing index and make a separately dated version. The checksum covers the decompressed TSV so different gzip implementations can be compared.

Plotly draws paired bars with linear and logarithmic scales. The HTML table in version 2 keeps all ten rows visible. The eleven-country graph uses the separately prepared R and ggplot2 traces.
