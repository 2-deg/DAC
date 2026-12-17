# V2 prototype visual review

Open `/concept` in the V2 preview. These are actual Chromium renders, captured at 1440×900 and 390×844 (prototypes and selector are full-page). The baseline is the **unchanged local homepage**, not a signed-out capture of Netlify production. Reduced motion was enabled for stable screenshots.

| Experience | Desktop | Mobile | Review |
|---|---|---|---|
| Unchanged homepage | [1440](baseline-1440.jpg) | [390](baseline-390.jpg) | Comparison baseline |
| Selection index | [1440](selector-1440.jpg) | [390](selector-390.jpg) | Direct navigation between all three options |
| A. Signal Atlas | [1440](atlas-1440.jpg) | [390](atlas-390.jpg) | Strongest opening identity and closest match to the brief. The dark field and serif headline command attention; the narrow instrument puts controls directly beneath the field. Next pass: tie each transformation to inspectable values so the particles explain more than the metaphor. |
| B. Decision Ledger | [1440](ledger-1440.jpg) | [390](ledger-390.jpg) | Strongest typography, illustration, and single-concept teaching. The story makes the interaction legible, but the experiment takes longer to reach on mobile. Next pass: bring the first decision into the illustrated opening. |
| C. Workbench | [1440](bench-1440.jpg) | [390](bench-390.jpg) | Strongest immediate manipulation and feedback. The compact mobile arrangement preserves all controls. The desktop instrument could go further toward an actual workspace: connections and data inputs should carry more visual weight than rectangular selectors. |

**Recommendation:** Advance A for the landing direction, with C as a useful independent reference for studio design. This is not a production selection or deployment. Compared with the baseline, each prototype starts with one story or task instead of exposing the standard application shell. No rendered Fanout comparison was possible; that does not block review.

**Verification:** `npm run verify` (60/60), `npm --prefix web run build`, and local Playwright Chromium at 320/390/1440 passed. The browser test exercises navigation, stage changes, the denominator calculation and device/threshold changes; it checks document overflow, request statuses and uncaught errors. A CI step reproduces the captures on subsequent visual workflow runs; CI was not run for this unpushed checkpoint. To reproduce with Playwright installed, start `npm run preview` after building, then run `node scripts/verify_concepts.cjs`.

## Unified direction — pending visual approval

`/concept/unified`: [desktop](unified-1440.jpg) · [mobile](unified-390.jpg). Atlas introduces the checkout question, Ledger changes the denominator, and Workbench applies that choice to another cohort. Shared state also feeds the Atlas evidence panel. These are calculated results from synthetic counts, not live company data. The unified route passed the same three widths plus a browser test covering chapter navigation, shared denominator, cohort switching and keyboard threshold changes. The previous recommendation above is retained as historical review; the proposed direction now combines all three.
