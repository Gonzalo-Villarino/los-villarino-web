# Surname geography, frozen 2014 edition v1

The study asks how concentrated each surname is and how much its distribution overlaps with Villarino. It uses selected estimates from the 2014 distribution tables on Forebears, recorded on 26 December 2026. Each input row includes its source URL. Later revisions to those pages have no effect on this edition.

## Reproduce offline

Run these commands from the project root or the extracted ZIP with Python 3.9 or later. No packages, network, accounts or random numbers are required.

```sh
python3 analysis/analyze.py --check
python3 analysis/analyze.py
```

The first command verifies the frozen input and compares recomputed files with the bundled results. The second writes the results, website JSON and downloadable ZIP. Preserve the original UTF-8 CSV with LF line endings. A change to the input requires a new version and checksum.

The input file is `public/data/forebears-2014-v1.csv`. Its SHA-256 digest is `7063b780da7347fdac293276a4a19e31f349e269f69bd0b31fd99f2e9ca340f9`.

## Reading the data

Each row pairs one surname spelling with a place. The ten archive countries and China have counts for five surnames. The additional 32 rows contain counts only for Villarino. This gives 43 places for Villarino and 11 for each other surname. Missing values for other spellings or locations are unknown. Never treat an omitted place as zero.

- `world_people` and `world_rank` repeat worldwide estimates on each row of a surname. Use one per surname. Never sum these columns across rows.
- `people` estimates bearers in the place. `one_in` is the denominator N in the reported local frequency of one in N. Rates per million are 1,000,000 / N and inherit rounding from N. `local_rank` refers to all surnames in that place.
- `place_id` links to the archive's location identifiers. `place_en` and `place_es` provide display names. The extra rows preserve separate reporting areas such as England and Hong Kong. Garcia follows the spelling indexed by Forebears.
- The summary and overlap CSV files report proportions on a scale from 0 to 1. Multiply by 100 for percentages. The overlap file includes both directions and self comparisons.

## Methods and limits

For each surname, divide each place count by that surname's total within the selected panel to obtain shares p. Compare the ten archive countries alone with the same ten plus China. The choice of countries changes results substantially, particularly for Wang. Coverage is the panel total divided by the reported global estimate. The full 43-place summary is available for Villarino only.

Concentration is the sum of squared shares. The [inverse Simpson index](https://scikit.bio/docs/latest/generated/skbio.diversity.alpha.enspie.html) is its reciprocal, the number of equally represented places giving the same concentration. Two equal shares give 2. Shares of 90% and 10% give about 1.22.

Geographic overlap equals the sum across places of the smaller of two surname shares. This is equivalent to [Schoener's D](https://plantarum.ca/2021/12/02/sdm/). Identical proportions give 100% even if one surname has many more bearers. The score compares spatial distributions only.

Estimates have uneven coverage and no usable sampling error model in these tables. This descriptive analysis cannot identify relatives, infer migration, measure genetic similarity or establish present-day counts. The archive contains no individual observations in these files. Each source retains its own terms.

[Forebears Villarino](https://forebears.io/surnames/villarino) · [Pizarro](https://forebears.io/surnames/pizarro) · [Garcia](https://forebears.io/surnames/garcia) · [Smith](https://forebears.io/surnames/smith) · [Wang](https://forebears.io/surnames/wang)

## Figure and live interaction

The ZIP includes the rendered English SVG and the exported chart layers. Run `Rscript --vanilla analysis/plot.R` from the root to regenerate them. This optional step requires R and the packages listed in `analysis/r-versions.csv` to be installed. Those are the versions used to produce this edition. Fonts and software versions may affect rendering. Then rerun `python3 analysis/analyze.py` to refresh the bundle.

The script builds line, point, shaded and bar graphics with ggplot2. Two ggplotly conversions export the ten line and bar traces to JSON. The website renders these locally with Plotly.js, with bilingual hover text, linear and logarithmic axes and selectable series. The SVG shows all five names. The x-axis orders the eleven countries by their Villarino count. The shaded fill is a visual guide, not a confidence interval, a migration path or a time trend.
