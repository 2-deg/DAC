# V2 release certification — open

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
