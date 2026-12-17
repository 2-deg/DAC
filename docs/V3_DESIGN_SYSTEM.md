# Signal Field design system — V3

`web/src/signal-system.css` owns shared tokens and primitives. This replaces the old academic-journal palette and display type as creative constraints, not tested content or behaviors. See the [phase plan](FRONTEND_V3_IMPLEMENTATION_PLAN.md) for route migration.

| Role | Light | Dark | Sepia |
|---|---|---|---|
| Ground | Cool white `#f3f5fd` | Midnight `#0d1122` | Low-glare blush `#f5eee5` |
| Raised surface | White | Night slate | Warm white |
| Accent | Indigo `#3b45b8` | Ice cobalt `#b7c4ff` | Indigo violet `#534097` |
| Code | Midnight with cool-white type | Near-black with cool-white type | Midnight with cool-white type |

- **Type:** locally hosted Space Grotesk for headings and brand, system sans for long reading, monospace for precise values and identifiers. Use shorter breathing room above content, not a fixed type size or punctuation-sensitive layout. Avoid display monospacing for substantive prose.
- **Color:** violet ties each theme to the Signal Field. Semantic color supports, but never replaces, words or icons. Artistic scenes may have their own backgrounds; any foreground over artwork needs an intentional contrast treatment. Sepia is a token palette, not a filter; the Tailwind filter utility is excluded to keep artwork and contrast intact.
- **Controls:** `signal-control` and its solid variant provide a visible focus outline, hover/selected states and 44 px target height. Use SVGs beside text for navigation and named labels for icon-only controls. Prefer native `button`, `details`, and `dialog` semantics; do not assign ARIA menu semantics to ordinary navigation links. Global search retains its dialog and focus return.
- **Data and reading:** semantic tables with column headers, scoped row labels where helpful, and keyboard-accessible overflow when necessary. Preserve Markdown, KaTeX and their meanings; keep wide expressions scrollable and code copyable. Use fixed-width identifiers to trace joins, not decorative charts. Diagrams require accessible descriptions and a stable keyboard destination; preserve deferred activation and RC4 focus behavior. Add illustrations, transitions and charts only when they make a concept easier to understand.
- **Composition and motion:** compact controls on mobile, no mandatory sidebar, comfortable line length, no scroll hijacking. Prefer short opacity or transform transitions, disabled by reduced motion. Heavy diagram/studio modules remain lazy; no external type request or animation runtime added.

Phase 1 evidence: [light](visual-v3/system/light.jpg), [dark](visual-v3/system/dark.jpg), [sepia](visual-v3/system/sepia.jpg) curriculum captures show the tokens applied to the existing layout; these are not a curriculum redesign. Reviewed the rendered theme states; removed the unintended full-page sepia filter found during that review. Production build, 60-lesson integrity including table/math fixture, and [15 representative axe scans](visual-v3/system/axe.json) passed. Not a complete route, device or release certification.
