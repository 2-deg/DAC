# M12-C60-L60: Capstone Synthesis: Operating as a Full-Stack Senior Data Analyst

- **Level:** Advanced | **Prerequisites:** `M12-C58-L58`, `M12-C59-L59` | **Estimated Study Time:** 75 minutes
- **Learning Outcomes:**
  1. Integrate all 12 modules — from measurement scales and denominator hygiene to SQL cohorts, Python stats, Star Schema BI, Causal Inference, and AI Governance — into one cohesive professional operating system.
  2. Execute an end-to-end **BazaarPulse Quarterly Business Review (QBR)** from ambiguous stakeholder brief to reconciled executive deliverable.
  3. Audit your own work with an independent skeptic's checklist before ever hitting "Send."

## 1. The Full-Stack Analyst Operating Loop
Throughout **Data Analytics Universe**, Mira Nair progressed from averaging PIN codes (`M01`) to auditing Sample Ratio Mismatches, designing Star Schemas, defending against Simpson's Paradox, and evaluating Difference-in-Differences campaigns (`M10–M12`). Every senior analyst project follows the exact same 7-step loop:
1. **Frame the Decision (`M09`):** Lock the business lever, numerator/denominator, and counterfactual.
2. **Extract & Model Cleanly (`M04`, `M08`, `M11`):** Write sargable SQL/dbt on governed Bronze→Silver→Gold layers; guard against `NULL` 3-valued logic and join fan-out.
3. **Profile & Clean Transparently (`M06`):** Check MCAR/MAR/MNAR, preserve legitimate B2B outliers, log every exclusion with checksums.
4. **Analyze Rigorously (`M01`, `M02`, `M05`, `M10`):** Use weighted ratios, Welch/nonparametric tests, power/SRM/CUPED checks, or DiD pre-trends; quantify uncertainty honestly.
5. **Visualize & Tell the Story (`M07`, `M08`):** Zero-baseline bars, accessible palettes, direct annotations, BLUF executive headline.
6. **Govern & Verify (`M12`):** Zero PII leakage, read-only AI verification, Finance reconciliation within `₹0.01`.
7. **Close the Loop:** Measure actual post-launch impact and feed lessons back into the team's metric repository.

## 2. Independent Pre-Send Skeptic's Checklist (10 Non-Negotiable Gates)
- [ ] **Denominator Check:** Did I sum numerators and denominators separately rather than averaging percentages?
- [ ] **Grain Check:** Did every join preserve expected row counts without fan-out?
- [ ] **NULL Check:** Did `!=` or `NOT IN` silently drop valid `NULL` rows?
- [ ] **Outlier & Mix Check:** Did I check for B2B/whale segments and Simpson's Paradox across key dimensions?
- [ ] **Uncertainty Check:** Did I report sample size `n`, confidence intervals / guardrails, and distinguish correlation from causation?
- [ ] **Reconciliation Check:** Does my headline total match the Finance/Warehouse source of truth?
- [ ] **Visual Integrity Check:** Zero baselines on bars, colorblind-safe palette, insight title, alt text?
- [ ] **Privacy Check:** Zero raw PII exposed or uploaded to external tools?
- [ ] **Reproducibility Check:** Can a teammate re-run my SQL/Python script from scratch and obtain identical numbers?
- [ ] **Actionability Check:** Does Sentence 1 clearly state the recommended business decision?

## 3. Visual Specification
```mermaid
flowchart LR
  M1["M01-M02
Math & Stats"] --> M3["M03-M05
Excel, SQL, Python"]
  M3 --> M6["M06-M08
Cleaning, Viz, BI"]
  M6 --> M9["M09-M10
Business & Causal"]
  M9 --> M11["M11-M12
Eng, Gov & Safe AI"]
  M11 --> EXEC["Trusted Executive
Decision Impact"]
```
*Alt text:* Master capstone synthesis connecting all 12 curriculum modules into trusted executive decision impact.

## 4. Next Step: Apply Everything in V13 Projects & Virtual Workplace
Proceed directly to `projects/` (End-to-End Portfolio Projects) and `case_studies/virtual_workplace/` to practice executing realistic stakeholder tickets, messy datasets, and executive memos under real-world constraints.

## 5. References
- Complete Source Registry: `references/source_registry.md` (`SRC-001` through `SRC-018`).
