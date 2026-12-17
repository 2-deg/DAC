# V2 performance report — controlled comparison still needed

The production build now lazy-loads each studio independently, avoids unneeded SQL/chart dependencies when opening the workbook, and uses local system font fallbacks without Google Fonts requests. Existing routes remain separately code-split.

Measurements are local Chromium at 390×844, three cold browser contexts per route, 4× CDP CPU throttling, no network throttling, and a 1.6-second post-render observation window. The blocking value is observed long-task duration above 50 ms, **not Lighthouse TBT**. The post-split sample ran on RC1 while the route matrix shared the same CPU; the timings are confounded and cannot certify a speedup or regression. RC2 also removes the remote fonts and requires an uncontended rerun.

| Route | Encoded JS bytes before → after (median) | LCP ms before → after (median, contended) | CLS before → after | Observed blocking ms before → after |
|---|---:|---:|---:|---:|
| Home | 102,573 → 102,528 | 652 → 4,688 | .115 → .115 | 94 → 2,613 |
| Spreadsheet | 273,705 → 105,031 | 740 → 5,272 | .041 → .041 | 200 → 3,873 |
| C53 lesson | 1,083,577 → 609,683 | 1,188 → 9,168 | .115 → .115 | 1,312 → 8,648 |

The workbook's consistent 62% encoded JS reduction is the clearest isolated result. The lesson run sometimes had not finished fetching diagram code at the observation cutoff; do not treat its lower byte median as an optimization result. The build still warns about large diagram chunks. See [before](release-evidence/performance-before.json) and [contended RC1](release-evidence/performance-rc1-contended.json). Pending: repeat with no concurrent tests, wait for diagrams, measure interaction latency and memory, and validate on a representative Android device. Four low-severity install advisories were reported; they were not changed in this candidate.

## Uncontended RC2 measurements

After the matrix exited, the same local 4× CPU procedure was repeated with no concurrent verification. [Raw RC2 samples](release-evidence/performance-rc2.json).

| Route | LCP before → RC2 | CLS before → RC2 | Observed blocking before → RC2 | Encoded JS before → RC2 | Requests before → RC2 |
|---|---:|---:|---:|---:|---:|
| Home | 652 → 616 ms | .115 → .115 | 94 → 70 ms | 102,573 → 102,528 B | 5 → 4 |
| Workbook | 740 → 676 ms | .041 → .041 | 200 → 157 ms | 273,705 → 105,034 B | 13 → 9 |
| C53 lesson | 1,188 → 1,156 ms | .115 → .115 | 1,312 → 1,253 ms | 1,083,577 → 1,083,963 B | 30 → 30 |

A separate layout-shift attribution showed the shared footer leaving the viewport when lazy route content appears on the homepage and C53. Reserve appropriate space for the route fallback or avoid rendering a visible footer until content is ready, then verify on a new immutable candidate. The lesson still has meaningful blocking under CPU throttling; trace Markdown, diagram rendering and long tasks before optimizing further. Interaction latency, device memory and ordinary Android performance are not certified. These remaining performance issues preclude an unconditional release recommendation.
