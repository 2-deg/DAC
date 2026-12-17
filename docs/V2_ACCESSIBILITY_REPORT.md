# V2 accessibility report — sampled checks

On local RC2, axe-core 4.14.1 reported **zero violations in 15 sampled page/theme scans**: homepage, C53 lesson, mathematics studio, assessment and reference library, each at 390 px in light, dark and sepia. [Raw scan results](release-evidence/rc2-axe.json). This is not a full-route audit and is not a WCAG compliance claim.

Development scans exposed a branding name mismatch, a non-focusable scrolling code sample, skipped headings, and state label/foreground contrast issues. The refinement aligns the brand accessible name with visible text, makes code scroll regions focusable, fixes sampled heading levels and adjusts sampled theme contrast. Global search now uses a native modal dialog with named input and close control. Manual Chromium verification confirmed input focus, Escape and return to the opener, keyboard shortcut and navigation/history with reduced motion enabled.

Still needed: assistive-technology reading checks, full control and touch-target walkthrough, keyboard interaction on all studios, wider route-level contrast review and checks that all specialized charts convey an equivalent text description. Automated scanning does not judge whether a diagram explanation is educationally sufficient.

## RC3 repeat

[15 axe scans](release-evidence/rc3-axe.json) across the existing representative page/theme selection found zero violations. [Focused browser scenarios](release-evidence/rc3-functional.json) confirmed that search moves focus into the dialog, Escape restores it, and the selected theme survives reload. At the emulated mobile viewport with reduced motion, the first C01 Mermaid diagram rendered after scrolling, after explicit Enter activation, and after loading a direct `#sec-2` link and scrolling to the diagram. No Mermaid entry request was observed before activation. [Diagram observations](release-evidence/rc3-diagram.jsonl). The explicit activation control is replaced on load and did not retain focus in the programmatic keyboard probe; document this as a follow-up alongside the spreadsheet keyboard/label findings. This was not a screen-reader or physical-device audit.
