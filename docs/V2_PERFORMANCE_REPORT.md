# V2 performance report — RC3 and RC4 measured comparisons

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

## Immutable RC3: uncontended 4× CPU comparison

Same protocol and observation window as RC2. [Raw RC3 samples](release-evidence/performance-rc3.json).

| Route | LCP RC2 → RC3 | CLS RC2 → RC3 | Observed blocking RC2 → RC3 | Encoded JS RC2 → RC3 | Requests |
|---|---:|---:|---:|---:|---:|
| Home | 616 → 684 ms | .115 → 0 | 70 → 94 ms | 102,528 → 102,528 B | 4 → 4 |
| Workbook | 676 → 764 ms | .041 → 0 | 157 → 210 ms | 105,034 → 105,031 B | 9 → 9 |
| C53 lesson | 1,156 → 908 ms | .115 → 0 | 1,253 → 211 ms | 1,083,963 → 280,922 B | 30 → 18 |

The route footer now commits with the route instead of shifting out of an empty loading shell; no artificial height is reserved. The Vite lesson modules contain one authored lesson each; only its exhibit module is requested. Memoization avoids re-rendering unchanged reading sections during navigation/progress updates. The initial C53 window no longer includes Mermaid: it is deferred to proximity or explicit activation, not removed. Initial lesson blocking fell 83% and bytes fell 74%; neither home nor workbook became faster in these samples. The large Mermaid chunk warning remains relevant when the graphic is requested.

A separate cold C53 sample used Chromium Pixel 5 touch/viewport emulation, 4× CPU, 150 ms latency and 1.6 Mbps down/0.75 Mbps up. RC2 → RC3: LCP 3,452 → 2,932 ms, CLS .133 → 0, observed blocking 483 → 190 ms, JS 624,396 → 280,922 B, and Playwright tap-to-assertion wall time 342 → 184 ms (not INP). RC2 was still fetching deferred assets at the cutoff, so its byte figure is not a complete download total. The sampling profile shows initial Markdown JS still present but no sampled Mermaid JS in RC3, versus 237 ms attributed to its entry module in RC2; GC samples fell from 73 to 31 ms, which is not a memory footprint measurement. [Profile summary](release-evidence/rc3-android-profile.json). These results are a simulation, not measurements on Android hardware or a field performance guarantee.

### Simulated mobile scroll, paint, memory and motion

Single cold samples per route/candidate under the same Pixel 5 network and CPU settings. The scroll probe advanced 24 CSS px per animation frame for 1.2 seconds (scripted scrolling, not finger-gesture or compositor latency). It ran before the RC3 diagram entered the proximity threshold. The initial snapshot is 1.8 seconds after the exhibit is present; heap readings are transient V8 used heap, not process memory or GC-normalized figures.

| Lesson | FCP RC2 → RC3 | LCP | CLS | Initial JS | Initial JS heap | Scroll frames over 50 ms |
|---|---:|---:|---:|---:|---:|---:|
| C01 | 1,268 → 1,200 ms | 3,816 → 3,548 ms | .133 → 0 | 624,396 → 283,055 B | 12.0 → 7.8 MB | 4 → 0 |
| C31 | 1,124 → 1,164 ms | 3,592 → 3,056 ms | .133 → 0 | 624,396 → 281,722 B | 10.6 → 8.1 MB | 6 → 0 |

[Scroll captures](release-evidence/rc3-mobile-scroll.jsonl) show the initial reading experience; drawing a deferred diagram still incurs work, and these are not whole-session savings. A separate [motion probe](release-evidence/rc3-motion.jsonl) found a 240 ms route entry and a visible 550 ms theme transition in the sampled normal-motion run; reduced motion made the route animation effectively instantaneous and hid the theme overlay. Theme switching remained usable by touch. This did not evaluate physical-device GPU use or animation frame pacing.

## RC4: focus fix, fresh immutable measurements

The same uncontended three-cold-context protocol (Chromium 390×844, 4× CPU, reduced motion, 1.6 seconds after heading, no network throttle) was repeated on the [RC4 artifact](V2_FINAL_RELEASE_CERTIFICATION.md#rc4-immutable-focus-fix-candidate). [Raw measurements](release-evidence/performance-rc4.json). RC3 data above remain historical and do not certify RC4.

| Route | LCP RC3 → RC4 | CLS RC3 → RC4 | Observed blocking RC3 → RC4 | Encoded JS RC3 → RC4 | Requests |
|---|---:|---:|---:|---:|---:|
| Home | 684 → 604 ms | 0 → 0 | 94 → 65 ms | 102,528 → 102,533 B | 4 → 4 |
| Workbook | 764 → 684 ms | 0 → 0 | 210 → 120 ms | 105,031 → 105,037 B | 9 → 9 |
| C53 lesson | 908 → 964 ms | 0 → 0 | 211 → 274 ms | 280,922 → 281,002 B | 18 → 18 |

The C53 blocking sample is higher than RC3 but remains below the RC2 baseline of 1,253 ms. These are small lab samples; do not attribute timing changes to the focus patch alone. The initial C53 JS payload is still about 74% smaller than RC2. The separate [RC4 emulated mobile C53 profile](release-evidence/rc4-android-profile.json) at 150 ms latency, 1.6 Mbps down/0.75 Mbps up and 4× CPU observed 3,016 ms LCP, zero CLS, 261 ms blocking, 281,002 initial JS bytes and 174 ms tap-to-assertion wall time (not INP). Initial Mermaid work was still deferred.

The [simulated mobile scroll and heap samples](release-evidence/rc4-mobile-scroll.jsonl) saw C01/C31 FCP of 1,144/1,100 ms, LCP of 3,224/3,080 ms, initial JS heap of 7.8/8.1 MB and no scripted scroll frame gaps above 50 ms in either run. The [motion probe](release-evidence/rc4-motion.jsonl) observed the same 240 ms route entry and the theme overlay hidden under reduced motion. The scroll samples precede diagram rendering; neither hardware performance nor whole-session memory is certified.
