# Data Analytics Universe — UI/UX Audit

## Key Issues Identified Before Redesign
1. **Over-decorated landing hero:** Gradient-clipped text and glowing ambient spotlights felt more like a SaaS marketing template than a technical learning platform.
2. **Disconnected curriculum overview:** Learners could not visually inspect how the 12 modules (`M01`–`M12`) connect via prerequisites directly from the homepage.
3. **Visual surface noise:** Mix of `rounded-3xl`, heavy shadows, and inconsistent border weights across pages.

## Improvements Implemented
- Adopted a calm, high-contrast engineering palette (`#0B0D10` dark / `#FAFAFA` light / `#F8F3E8` sepia) with hairline `1px` borders and restrained blue accents (`#8AB4F8` / `#2563EB`).
- Replaced the decorative hero with an authoritative editorial hero + interactive **12-Module Knowledge Map** with clickable nodes, live prerequisite highlighting, and an accessible list view.
- Structured the homepage into distinct editorial sections: **Hero**, **Interactive Knowledge Map**, **Choose Where to Start (Role Pathways)**, and **Live Browser Studios**.
- Preserved 100% of existing routes, 60 lessons, 6 studios, SQLite-Wasm, datasets, assessments, and progress persistence.
