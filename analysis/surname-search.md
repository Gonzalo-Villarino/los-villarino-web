# Comparing surnames in national censuses

[Try the bilingual search](https://los-villarino.lovable.app/estadisticas?lang=en#grafico) · [Download the frozen national index](../public/data/surnames-v1.tsv.gz) · [Build script](build_surname_index.py) · [Tests](../src/test/surname-lookup.test.ts)

Version 1 contains **372,032 distinct source spellings** after combining three national tables by exact uppercase spelling. A spelling can occur in several tables. The search field accepts a surname and compares its published count with Villarino within each country. The input stays in the browser and never becomes part of the request URL.

## Sources and scope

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

The site loads the compressed file on first search. Plotly draws paired bars with two scales and the HTML table keeps all three rows visible. The eleven-country graph uses the separately prepared R and ggplot2 traces.
