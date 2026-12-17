# V2 release certification — RC3 history and RC4 final review

## Immutable candidates

| Property | RC1 (invalidated) | RC2 (candidate under test) |
|---|---|---|
| Git commit | `f4237313131ef1bd51c42ad97819c61e54d4a41b` | `87108b89408484c4a6e799ec2d5b4cbd10af7dc0` |
| UTC build timestamp | 2026-12-17T20:55:08Z | 2026-12-17T20:57:57Z |
| Artifact checksum | `f092994c67b3b5682d06fddc6aa89a67a6367143b4812c499fcd2966a7bbc197` | `fa5d2f28e0145f6aeb107890512d73428dd2f08de684bb5405091b8cbf279008` |
| Vite preview | 4181 | 4182 |

Both candidates were built from independent clean Git archive exports with `npm --prefix web ci`, then `npm --prefix web run build`. The artifact hash is the SHA-256 of the sorted relative-path SHA-256 manifest of `web/dist`. Lockfile SHA-256: `79148a4bdef6d6090aedfcd800c9a1d74146eb372553d96f50451076fbe1760a`. Node 22.22.3, Playwright 1.56.1, Chromium 141.0.7390.0. The RC2 matrix uses the script from its export, 79 routes, three themes, nine requested widths, 900 px viewport height and reduced motion. Documentation updates do not modify the served export.

## Status by gate

- **Implementation:** all 60 lesson exhibits, six studios and major application routes remain present. Refinement added an execution path to engineering traces, improved the governance decision diagram, and removed the search modal's unmanaged tab sequence.
- **Integrity:** clean builds and all 60 lesson integrity checks passed on both candidates.
- **RC1 matrix:** deliberately stopped and invalidated when blocked external font requests caused console errors. The cumulative record is **0 passed, 790 failed, 1,343 not executed**. See [RC1 matrix](release-evidence/rc1-invalidated-matrix.json). RC2 removes those remote requests instead of suppressing errors in the test.
- **RC2 automated route matrix: 2,133 passed, 0 failed, 0 skipped.** [Machine-readable visit ledger](v2-rc2-matrix.json). No RC2 failure screenshots were required. The matrix certifies its automated checks only; overlap, clipped text, control usability, focus order and visual quality are not independently proven for each visit.
- **Functional:** the [RC2 scenario log](release-evidence/rc2-functional.json) records search focus/Escape, browser history, lesson refresh, theme persistence, edited workbook revenue, real SQLite execution, and a CSV download. The [coverage matrix](LESSON_VISUAL_COVERAGE_V2.md) and [implementation evidence](visual-v2/implementation/README.md) record broader development-stage interactions; they are not all rerun on RC2.
- **Visual:** [before and after review](V2_RELEASE_REVIEW.md), plus [RC2 screenshots](release-evidence/rc2-screens/) of the major routes and updated C51–C60 desktop/mobile engineering and governance exhibits. The visual report is representative, not a full V1 screenshot inventory. Direct rendered Fanout comparison remains unavailable.
- **Other gates:** [accessibility](V2_ACCESSIBILITY_REPORT.md), [performance](V2_PERFORMANCE_REPORT.md), [deployment](V2_DEPLOYMENT_VERIFICATION.md). No final PR, hosted preview, or production merge has occurred.

## Next action

RC2 passed the automated matrix and sampled checks. The next refinement target is the measured lazy-route footer shift and lesson main-thread cost; then build an immutable RC3 and rerun the full matrix, focused interactions and performance measurements. Complete the remaining manual and device checks before pushing or opening a final review PR.

### Additional RC2 regression results

A separate Chromium run reached all 60 canonical lessons at 390 px, operated one control per exhibit, checked that exhibit markup changed, and checked document width. A separate 390/1440 px smoke run passed for all six studios and for assessments, portfolio, dashboard, stories and reference. It exercised sample-size/Bayes switching, workbook summary selection, SQLite preview, group-by/dialect changes, missing-rating filtering, BI baseline/DAX switching, practice answers, dossier shipment state, curriculum links, story perspective and reference search. These are scenario checks, not exhaustive coverage of every control. The RC2 deep-link response at `/lesson/M12-C60-L60` matched the immutable `index.html` hash; SQLite WASM and the raw-orders CSV returned the expected MIME types.

## RC3 immutable source candidate

- Source `34fdbd232b2611f6a1680523d1207554676c698a`; clean Git archive, clean npm install, production build and `npm run verify` (all 60 checks plus regression fixtures) passed.
- Build UTC `2026-12-17T21:13:03Z`; sorted `dist` checksum `8d3c26b70fa2ac1961df832065326250ef73b22369ccb2da365c177b8d8c4f55`; lockfile SHA-256 `79148a4bdef6d6090aedfcd800c9a1d74146eb372553d96f50451076fbe1760a`. Node 22.22.3, Playwright 1.56.1, Chromium 141.0.7390.0; immutable Vite preview on port 4183.
- First full route matrix, run alongside focused browser suites: [2,131 passed, 2 failed, 0 skipped](release-evidence/rc3-matrix-run1.json). Sepia C24 at 412 px and C21 at 1024 px timed out waiting for readiness, each still showing the route fallback; the [failure captures](release-evidence/rc3-matrix-run1-failures/) are retained. Repeat the same full matrix without competing browser checks, without changing timeouts, verifier, source, or served output.
- The per-lesson interaction suite exercised all 60 exhibits at 390 and 1440 px. Studio and application checks at both widths covered all six studios, assessments, portfolio, progress dashboard, stories, reference and workplace ticket persistence. The initial cleaning probe asserted before dataset marks had rendered; a separate readiness-aware probe passed both widths. Five focused browser scenarios passed and 15 axe scans reported no violations. See [accessibility notes](V2_ACCESSIBILITY_REPORT.md) for manual limitations.
- [42 desktop/mobile captures](release-evidence/rc3-screens/) from RC3, including landing, atlas, search, workplace, lessons and studio/application examples. Direct rendered Fanout comparison remains unavailable.
- [Performance before/after](V2_PERFORMANCE_REPORT.md): zero observed CLS on all three comparable routes and lower initial C53 blocking and JS bytes. Results are lab simulation, not physical Android evidence.
- **Uncontended repeat: 2,133 passed, 0 failed, 0 skipped** ([complete visit ledger](v2-rc3-matrix.json)). The full cross-product used 79 routes, three themes and widths 320/360/375/390/412/768/1024/1440/1920. Neither first-run timeout repeated. The matrix is not exhaustive manual interaction, visual or accessibility coverage.
- **Review:** [PR #10](https://github.com/2-deg/DAC/pull/10), open and unmerged. The local certified source is the PR head. Netlify published its preview for this SHA, but the private preview prevents app verification; see the [deployment report](V2_DEPLOYMENT_VERIFICATION.md). Local certification is not hosted sign-off.
- The exact-SHA GitHub push build passed. PR build and visual/prototype checks also passed; the hosted browser gate remains open. Evidence is saved separately from the source candidate to keep the PR head and preview pinned to the certified SHA.

## RC4 immutable focus-fix candidate

| Property | RC4 |
|---|---|
| Source commit, clean Git archive | `c7dfaac50cbc5959096bdab19d75bbb37767f58b` |
| UTC build timestamp | `2026-12-17T21:33:43Z` |
| Sorted `web/dist` manifest SHA-256 | `09cd5a34ca0544e5e033d0e8c1e9f1b505e531329797f012766f5adf05515a6a` |
| `web/package-lock.json` SHA-256 | `79148a4bdef6d6090aedfcd800c9a1d74146eb372553d96f50451076fbe1760a` |
| Runtime and harness | Node 22.22.3, Chromium 141.0.7390.0, Playwright 1.56.1; immutable Vite preview on 4184 |

Clean `npm --prefix web ci`, production build and `npm run verify` (all 60 lessons and regression checks) passed. Source changes are limited to the deferred diagram focus behavior and focus indicator; no redesign or new feature. RC3's source, artifact identifiers, both route runs, reports and captures remain historical evidence; no RC3 pass is used for RC4. See the [keyboard](V2_ACCESSIBILITY_REPORT.md#rc4-deferred-diagram-focus) and [performance](V2_PERFORMANCE_REPORT.md#rc4-focus-fix-fresh-immutable-measurements) results.

- The first unchanged RC4 matrix finished **2,128 passed, 5 failed, 0 skipped**. All failures were 5-second readiness timeouts on sepia lesson visits. The [first ledger](release-evidence/rc4-matrix-run1.json) and [five failure screenshots](release-evidence/rc4-matrix-run1-failures/) are retained; those visits are not counted as passes.
- [Fresh interaction suite](release-evidence/rc4-interaction-suite.log): all 60 lesson exhibits, six studios, five applications and workplace persistence at 390 and 1440 px; 15 axe scans and five focused functional checks. The mobile deployment control passed locally, including search, theme, navigation, real SQLite query and downloads.
- [45 RC4 screenshots](release-evidence/rc4-screens/) include the mobile/desktop landing, atlas and lessons, studio/application captures and keyboard-focus states. No rendered Fanout comparison, real Android hardware test or hosted browser sign-off is claimed.
- **RC4 unchanged repeat: 2,133 passed, 0 failed, 0 skipped** across 79 routes × three themes × nine widths (320, 360, 375, 390, 412, 768, 1024, 1440, 1920). [Complete ledger](v2-rc4-matrix.json). No source, artifact, test or timeout changes between runs. The five first-run timeouts did not repeat; their cause was not established. This automated matrix does not prove usability or visual quality on every visit.
- [PR #10](https://github.com/2-deg/DAC/pull/10) is the final human visual approval checkpoint. The evidence-only commit following the RC4 source records this exact candidate; it does not change build inputs. Hosted verification remains blocked and nothing is authorized to merge.
