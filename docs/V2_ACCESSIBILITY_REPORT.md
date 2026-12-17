# V2 accessibility report — sampled checks

On local RC2, axe-core 4.14.1 reported **zero violations in 15 sampled page/theme scans**: homepage, C53 lesson, mathematics studio, assessment and reference library, each at 390 px in light, dark and sepia. [Raw scan results](release-evidence/rc2-axe.json). This is not a full-route audit and is not a WCAG compliance claim.

Development scans exposed a branding name mismatch, a non-focusable scrolling code sample, skipped headings, and state label/foreground contrast issues. The refinement aligns the brand accessible name with visible text, makes code scroll regions focusable, fixes sampled heading levels and adjusts sampled theme contrast. Global search now uses a native modal dialog with named input and close control. Manual Chromium verification confirmed input focus, Escape and return to the opener, keyboard shortcut and navigation/history with reduced motion enabled.

Still needed: assistive-technology reading checks, full control and touch-target walkthrough, keyboard interaction on all studios, wider route-level contrast review and checks that all specialized charts convey an equivalent text description. Automated scanning does not judge whether a diagram explanation is educationally sufficient.
