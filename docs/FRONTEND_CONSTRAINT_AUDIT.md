# Frontend Constraint Audit (Phase 0)

## Obsolete / Conflicting Project-Level Instructions Identified & Resolved

| # | File & Lines | Original Wording | Conflict with Redesign | Resolution |
|---|---|---|---|---|
| 1 | `README.md:5–11` | Specified Sky Blue `#0EA5E9` / `#38BDF8` palette and described DAU as a "future interactive educational web platform". | Conflicted with the new Fanout.sh / Linear-inspired dark/light/sepia editorial identity and live SPA architecture. | **Updated `README.md`** to establish the new visual identity, full frontend re-engineering authorization, device-specific responsive layouts, and content preservation rules. |
| 2 | `web/README.md:1–33` | Stock Vite + React template README with no DAU architecture or design system documentation. | Provided zero guidance on DAU's frontend architecture, responsive breakpoints, or deployment verification. | **Updated `web/README.md`** to document the DAU SPA architecture, design system, and verification commands. |
| 3 | `HANDOFF_GUIDE.md:14–18` | Referenced `#0EA5E9` / `#38BDF8` legacy accent tokens. | Outdated token reference compared to the active `#8AB4F8` (dark) / `#2563EB` (light) editorial palette. | **Retained as historical handoff artifact** with a clear note pointing to `docs/DESIGN_SYSTEM.md` as the authoritative frontend token source. |

## Legitimate Requirements Preserved (Non-Negotiable)
1. **100% Content Preservation:** All 60 lessons, 6 studios, MCQs, 12 case studies, 6 portfolio briefs, and BazaarPulse Commerce datasets remain intact.
2. **Global Markdown & Math Engine:** `RichMarkdown.tsx` AST rendering (tables, KaTeX math, Mermaid diagrams, `SRC-xxx` citations) remains global across all 60 lessons.
3. **Accessibility & Contrast:** WCAG AA+ contrast, keyboard navigation, visible focus states, and `prefers-reduced-motion` support.
4. **Multi-Platform Static Deployment:** Zero-config production builds for Netlify (`netlify.toml`), Vercel (`vercel.json`), and Render (`render.yaml`).
