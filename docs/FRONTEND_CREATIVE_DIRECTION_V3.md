# V3 art direction — Signal Field

**Status: homepage direction approved; [C17 prototype](V3_C17_REVIEW.md) awaiting visual approval.** The sections below record the original homepage checkpoint. No V3 deployment or merge. The baseline is published V2 RC4 (`f2db1c6f196b21b5b1163603e8c03f48b92bd066`).

## What governs the prototype

This document supersedes the visual prescriptions in the V2 direction, V2 implementation plan, earlier design system, redesign plans, task queue, and visual portions of the strict acceptance criteria. Those files, original concept routes, screenshots, commits and release ledgers remain historical evidence. Paper surfaces, Georgia, green/amber tokens, checkout storytelling, and the Signal Atlas / Decision Ledger / Workbench compositions are not mandatory. This is not a waiver of content parity, accessibility, reduced motion, keyboard/touch operation, security, supported routes, or truthful verification. The narrow scope of this checkpoint is intentional: do not apply this direction to lessons, labs or application surfaces before approval.

Reviewed the repository's README, continuation/handoff material, frontend audits, direction/specifications, implementation/review reports, acceptance criteria, CSS and route architecture. Global theme context continues to drive the study and app surfaces; the homepage has its own scene palette, including high-contrast light and warm sections. The shell shares the midnight/cobalt identity on existing navigation, search and footer; the underlying destinations, theme state, and search behavior remain. No internal theme token change, WebGL/runtime dependency, remote font request or new telemetry.

## Sources and rendered comparison

- [Fanout](https://fanout.sh/): readable page copy showed an immediate learning proposition followed by clearly labeled pathways. No independently rendered desktop/mobile or motion inspection occurred, and no designs or assets were copied.
- [Codrops](https://tympanus.net/codrops/): the public index's case-study descriptions for interactive tools and physical/digital design informed an instrument-led interaction instead of decorative motion alone. [Awwwards 3D directory](https://www.awwwards.com/websites/3d/): its descriptions and listings framed depth as part of a visual narrative. These were reference summaries, not a comparison of live renders.
- No separate user screenshot files were visible in the session. Actual repository captures used for comparison: [V2 desktop](release-evidence/rc4-screens/home-1440.jpg) and [V2 mobile](release-evidence/rc4-screens/home-390.jpg). On V2 desktop, a tall serif headline, boxed event map, checkout-step rail and dark green set the tone. On V2 mobile, the swappable map became a separate bordered plot under the copy. The V3 desktop artwork extends to the viewport edges behind the composition; on V3 mobile it is recropped around its bright nucleus below the opening message, without losing the primary action or becoming an inset rectangle. The new landing tells a platform-wide story first; checkout is one exercise, not the identity. Compare [V3 desktop](visual-v3/hero-1440.jpg) and [V3 mobile](visual-v3/hero-390.jpg).

## Five scenes and technologies

1. **Signal Field.** A locally served, AI-generated art asset, directed for this project, depicts a luminous gyroscope of data points. An authored SVG and a small pointer-driven CSS transform add depth without needing a GPU scene, animation loop or JavaScript to render the artwork. The hero names all eight disciplines. Space Grotesk is a locally served OFL font; the license is stored with it. The new wordmark and directional controls use SVG.
2. **The Knowledge System.** A lilac surface changes the pace. The inline SVG links eight disciplines around DAU; buttons highlight the corresponding ray, explain the skill, and lead to a real sample lesson. The rays are a conceptual map, not asserted prerequisite edges. The mobile composition puts the controls before the graphic.
3. **The Laboratories.** An instrument-style selector switches among six real studio destinations. Each selection changes the prompt, authored SVG trace and captioned illustration. The traces are chapter previews, not actual analysis results. The graph animates only on selection; on small screens the selector becomes two compact columns above it.
4. **The Virtual Workplace.** An amber decision scene uses the same illustrative data in two legitimate comparisons. A has 120 of 200 sessions and B has 90 of 100. Counts favor A; conversion rates favor B. Buttons update both the graphic and a live text explanation. The existing virtual workplace is one click away.
5. **The Next Move.** A quieter field closes with the curriculum and portfolio routes. No forced scroll, custom cursor, audio, endless ambient loop or modal gate.

Native buttons and links provide the same actions on touch and keyboard. Reduced motion disables drawing/arrival transitions, scroll-driven drift and pointer parallax. Scroll-driven sections are a CSS enhancement: the content stays visible without support for view timelines. Where sizes or color differ from the archived product, those changes are intentional within this homepage and shared-identity checkpoint.

## Review evidence

- [Full desktop](visual-v3/homepage-1440.jpg) · [full mobile](visual-v3/homepage-390.jpg) · [short desktop motion and interaction recording](visual-v3/homepage-motion.mp4).
- [Interaction ledger](visual-v3/review.json): five viewport widths (320/390/768/1440/1920) × three app themes; five scenes, no horizontal overflow or console/HTTP errors; keyboard discipline selection and conversion switch; lab selection; mobile Explore, global search and persisted theme.
- [15 representative axe scans](visual-v3/axe.json) found no violations. This is not a full accessibility audit or physical-device test. Visuals were inspected at desktop and mobile after rendering, not inferred from compilation.
- `npm run verify` passed all 60 lessons and the regression fixture. `npm --prefix web run build` passed. [Local smoke](visual-v3/local-smoke.log) checked nested lesson refresh, all six studio routes, SQLite WASM query, CSV/workbook and shared shell functionality. [Prototype smoke](visual-v3/prototype-smoke.log) checked the retained four prototypes, selector and homepage at three widths. This is not a full V3 release certification or production verification.

**Approval checkpoint:** review the prototype in desktop and mobile, including scroll and selector interactions. Keep V2 live until the V3 homepage and shared direction are approved. The Arena session uses its assigned branch, fast-forwarded to the published V2 merge before V3 implementation; no separate branch or deployment was created.
