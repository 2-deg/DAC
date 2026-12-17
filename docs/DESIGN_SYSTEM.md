# Data Analytics Universe — Design System (Fanout.sh-Inspired)

> **Historical visual guidance.** [V3 art direction](FRONTEND_CREATIVE_DIRECTION_V3.md) supersedes this document’s visual prescriptions for the V3 initiative. Functional and accessibility safeguards remain.

> Historical V1 record. Presentation prescriptions are superseded by [Creative Direction V2](FRONTEND_CREATIVE_DIRECTION_V2.md); functional and accessibility safeguards remain in force.

## Color Tokens

| Semantic Token | Light Mode | Dark Mode | Sepia Reading |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#FAFAFA` | `#0B0D10` | `#F8F3E8` |
| `--bg-secondary` | `#F1F3F5` | `#111418` | `#EFE7D6` |
| `--bg-elevated` | `#FFFFFF` | `#171B20` | `#FBF8F0` |
| `--text-primary` | `#171717` | `#F2F4F7` | `#2B241D` |
| `--text-secondary` | `#606773` | `#9CA3AF` | `#53473A` |
| `--border-subtle` | `#E1E4E8` | `#252A32` | `#E2D7C3` |
| `--accent` | `#2563EB` | `#8AB4F8` | `#B45309` |

## Typography
- **Display & Headings:** `Plus Jakarta Sans`, `Inter`, system-ui (`-0.025em` tracking, tight line-height)
- **Body & Editorial Reading:** `Inter`, system-ui (`15px–16px`, `1.65–1.7` line-height, `65ch–72ch` max measure)
- **Technical Metadata & Code:** `JetBrains Mono`, monospace (`11px–13px`)

## Surface & Border Philosophy
- Prefer crisp `1px solid var(--border-subtle)` hairline borders over heavy shadows or glowing gradients.
- Use restrained radii (`rounded-xl` / `rounded-lg`) and subtle hover border highlights (`hover:border-[var(--border-strong)]`).
- Respect `@media (prefers-reduced-motion: reduce)` globally.
