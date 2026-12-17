# C17 prototype — visual approval checkpoint

Scope: `M04-C17-L17` (including the `/lesson/L17` alias), shared V3 tokens from `baac13d`, no rollout of this reader to other lessons. Original Markdown, data and section anchors are unchanged. The existing SQL execution-order explorer is retained behind a disclosure, not redesigned during this checkpoint.

## Rendered comparison

No set of nine user attachment files was visible in this session. I inspected actual pre-change C17 captures from the approved homepage baseline, plus the resulting desktop, mobile, dark/sepia exhibit and focused-reading views. The pre-change title was oversized and serif; on mobile the icon column narrowed the entire introduction and the exhibit started below several blocks of metadata. The prototype preserves the title, but uses the whole mobile column and a compact opening with the details in a native disclosure. The light desktop reader gets a contextual outline and faint table artwork; the mobile reader removes the art and outline, not the content. Only the site header is sticky during ordinary reading; Focus mode hides that header and outline and keeps one reader toolbar. The first visual now does instructional work sooner: on these screenshots the exhibit begins at about y=512 vs. y=695 (desktop) and y=379 vs. y=595 (mobile).

| View | Baseline | V3 |
|---|---|---|
| Desktop, 1440 px | [Before](visual-v3/c17/baseline-1440.jpg) | [Reader](visual-v3/c17/reader-1440.jpg) · [Focus mode](visual-v3/c17/focused-reading-1440.jpg) |
| Mobile, 390 px | [Before](visual-v3/c17/baseline-390.jpg) | [Reader](visual-v3/c17/reader-390.jpg) · [Focus mode](visual-v3/c17/focused-reading-390.jpg) |
| Related tables, desktop | — | [Light](visual-v3/c17/normalized-light-1440.jpg) · [Dark](visual-v3/c17/normalized-dark-1440.jpg) · [Sepia](visual-v3/c17/normalized-sepia-1440.jpg) |
| Related tables, mobile | — | [Light](visual-v3/c17/normalized-light-390.jpg) · [Dark](visual-v3/c17/normalized-dark-390.jpg) · [Sepia](visual-v3/c17/normalized-sepia-390.jpg) |

## Teaching mechanism

1. Start with two orders that each have a copy of Priya’s current city. **Apply move** changes the latest flat row, leaving the older row visibly stale.
2. Switch to **Normalized records**. A parent table has one PK `101`; two orders use `101` as their FK. The table connector shows the one-to-many relationship. The same move updates one parent row and a lookup by FK resolves Pune in both joined results. No order row is rewritten. Reset restores Bengaluru.
3. The exhibit describes these as illustrative records and explicitly separates the current city from an order-time shipping address. It does not replace the authored Mermaid ERD (which also shows products, items and categories), real database example, practice, quick check or references. The authored lesson states 50 minutes; this prototype displays that source estimate rather than the older curriculum badge's 45.

The exhibit uses HTML tables, buttons, a small authored SVG and an announced text readout—not rasterized data, animation-only information, a new dependency or a change to the database. The existing deferred diagram loader and its RC4 keyboard-focused activation are untouched.

## Verification and open work

- `npm run verify` (including all 60 lessons and the table/math regression) and the production build passed.
- [Browser ledger](visual-v3/c17/review.json): 15 fresh C17 viewport–theme combinations (320, 390, 768, 1440, 1920 px × light, dark, sepia); all 11 authored sections, no horizontal overflow or browser errors, keyboard move/model switching and joined results, and reset. Three mobile axe scans of the normalized state (one per theme) reported zero violations after correcting inherited practice-control colors. Separate checks covered retained alias and section hash, SVG rendering, contents focus handoff, Escape from focus mode, notes/bookmark/text size/completion across reload, authored solution reveal, SQLite handoff, and C18’s existing exhibit. [Shared shell smoke](visual-v3/c17/shared-shell-smoke.log) checked direct lesson refresh, mobile navigation, search, theme, six studios, SQLite, and CSV/workbook assets.
- **Performance smoke only:** local Chromium, 390 × 844, reduced motion, 4× CPU, three cold contexts per build and a 1.6 s post-heading window. [RC4 samples](visual-v3/c17/perf-rc4.json) and [V3 samples](visual-v3/c17/perf-v3.json): median CLS **0 → 0**; observed blocking **214 → 213 ms** (not Lighthouse TBT); LCP **880 → 1,012 ms**; encoded initial JavaScript **281,734 → 285,927 bytes**. The small run shows stable blocking and layout but a higher paint median; it is not evidence of performance parity or a hardware result. No new animation runtime or eager Mermaid load was introduced. Continue measuring before broader rollout.
- No full release certification or production deployment was attempted. Phase 3 (other lessons and every exhibit, including an actual SQL execution-stage visualization), studio/application redesigns, and homepage refinements remain gated on C17 approval.
