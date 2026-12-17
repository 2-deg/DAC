# V2 accessibility report — sampled checks

On local RC2, axe-core 4.14.1 reported **zero violations in 15 sampled page/theme scans**: homepage, C53 lesson, mathematics studio, assessment and reference library, each at 390 px in light, dark and sepia. [Raw scan results](release-evidence/rc2-axe.json). This is not a full-route audit and is not a WCAG compliance claim.

Development scans exposed a branding name mismatch, a non-focusable scrolling code sample, skipped headings, and state label/foreground contrast issues. The refinement aligns the brand accessible name with visible text, makes code scroll regions focusable, fixes sampled heading levels and adjusts sampled theme contrast. Global search now uses a native modal dialog with named input and close control. Manual Chromium verification confirmed input focus, Escape and return to the opener, keyboard shortcut and navigation/history with reduced motion enabled.

Still needed: assistive-technology reading checks, full control and touch-target walkthrough, keyboard interaction on all studios, wider route-level contrast review and checks that all specialized charts convey an equivalent text description. Automated scanning does not judge whether a diagram explanation is educationally sufficient.

## RC3 repeat

[15 axe scans](release-evidence/rc3-axe.json) across the existing representative page/theme selection found zero violations. [Focused browser scenarios](release-evidence/rc3-functional.json) confirmed that search moves focus into the dialog, Escape restores it, and the selected theme survives reload. At the emulated mobile viewport with reduced motion, the first C01 Mermaid diagram rendered after scrolling, after explicit Enter activation, and after loading a direct `#sec-2` link and scrolling to the diagram. No Mermaid entry request was observed before activation. [Diagram observations](release-evidence/rc3-diagram.jsonl). The explicit activation control is replaced on load and did not retain focus in the programmatic keyboard probe; document this as a follow-up alongside the spreadsheet keyboard/label findings. This was not a screen-reader or physical-device audit.

## RC4 deferred diagram focus

The native button remains mounted if scrolling caused by keyboard focus brings it into the lazy-load threshold. Explicit activation focuses the persistent region named “Visual diagram,” with a visible outline, before replacing the button with a live loading status. The region stays focused through module loading and SVG rendering; it is not an extra Tab stop. Passive scrolling loads the graphic without moving focus.

[Keyboard evidence](release-evidence/rc4-keyboard.jsonl): natural Tab to the button; Enter in light and Space in dark and sepia (including holding Space while the region enters the viewport); visible focus before, during and after a deliberately delayed lazy import; Tab into the labeled zoom controls and Space to zoom; direct `#sec-2` and passive scroll without focus theft. [Light](release-evidence/rc4-screens/diagram-keyboard-light-390.jpg) · [dark](release-evidence/rc4-screens/diagram-keyboard-dark-390.jpg) · [sepia](release-evidence/rc4-screens/diagram-keyboard-sepia-390.jpg). No physical-device or screen-reader audit was run. Existing spreadsheet follow-ups are outside this focus fix.

Fresh RC4 [axe results](release-evidence/rc4-axe.json): zero violations in 15 representative scans. The [five RC4 focused scenarios](release-evidence/rc4-functional.json) also passed, including the search focus and Escape checks. This is not a route-wide WCAG conformance claim.
