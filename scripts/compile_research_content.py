#!/usr/bin/env python3
"""Compile all 127 research files + 3 regenerated artifacts into web/src/data/ and web/public/assets/."""
import csv
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_OUT = ROOT / "web" / "src" / "data"
ASSETS_OUT = ROOT / "web" / "public" / "assets"
DATA_OUT.mkdir(parents=True, exist_ok=True)
ASSETS_OUT.mkdir(parents=True, exist_ok=True)

# 1. Copy static assets
static_copies = [
    (ROOT / "fig1_before_after_truncated_axis.png", ASSETS_OUT / "fig1_before_after_truncated_axis.png"),
    (ROOT / "fig2_b2c_order_distribution.png", ASSETS_OUT / "fig2_b2c_order_distribution.png"),
    (ROOT / "diagrams" / "dau_semantic_pipeline.svg", ASSETS_OUT / "dau_semantic_pipeline.svg"),
    (ROOT / "excel" / "workbooks" / "BazaarPulse_Excel_Practice.xlsx", ASSETS_OUT / "BazaarPulse_Excel_Practice.xlsx"),
    (ROOT / "sql" / "bazaarpulse.db", ASSETS_OUT / "bazaarpulse.db"),
    (ROOT / "web" / "node_modules" / "sql.js" / "dist" / "sql-wasm.wasm", ROOT / "web" / "public" / "sql-wasm.wasm"),
]
for src, dst in static_copies:
    if src.exists():
        shutil.copy2(src, dst)

# Copy CSV datasets to public/assets/datasets/
ds_dir = ASSETS_OUT / "datasets"
ds_dir.mkdir(exist_ok=True)
for csv_file in ROOT.glob("bazaarpulse_*.csv"):
    shutil.copy2(csv_file, ds_dir / csv_file.name)

# 2. Compile Curriculum Manifest + All 60 Lessons
manifest = json.loads((ROOT / "curriculum_manifest.json").read_text(encoding="utf-8"))
dag = json.loads((ROOT / "prerequisite_dag.json").read_text(encoding="utf-8"))

# Build index of lessons metadata + individual lesson JSONs (or a single clean bundle)
lessons_meta = []
lessons_content = {}

for l in manifest["lessons"]:
    fname = pathlib.Path(l["file_path"]).name
    fpath = ROOT / fname
    text = fpath.read_text(encoding="utf-8") if fpath.exists() else ""
    words = len(text.split())
    study_time = re.search(r"Estimated Study Time:\*\*\s*(\d+)\s+minutes?", text, re.I)
    # Extract first heading or title
    title = l.get("title", fname)
    # Parse sections by ##
    sections = []
    current_heading = "Overview"
    current_lines = []
    for line in text.splitlines():
        if line.startswith("## "):
            if current_lines:
                sections.append({"heading": current_heading, "body": "\n".join(current_lines).strip()})
            current_heading = line[3:].strip()
            current_lines = []
        else:
            current_lines.append(line)
    if current_lines:
        sections.append({"heading": current_heading, "body": "\n".join(current_lines).strip()})

    # Extract prerequisites from DAG
    prereqs = [e["from"] for e in dag.get("edges", []) if e["to"] == l["lesson_id"]]
    unlocks = [e["to"] for e in dag.get("edges", []) if e["from"] == l["lesson_id"]]

    lessons_meta.append({
        "lesson_id": l["lesson_id"],
        "chapter_id": l.get("chapter_id", ""),
        "module_id": l.get("module_id", ""),
        "title": title,
        "difficulty": l.get("difficulty", "Beginner"),
        "estimated_minutes": int(study_time.group(1)) if study_time else l.get("estimated_minutes", 25),
        "word_count": words,
        "source_file": fname,
        "prerequisites": prereqs,
        "unlocks": unlocks,
        "section_count": len(sections),
    })
    lessons_content[l["lesson_id"]] = {
        "lesson_id": l["lesson_id"],
        "title": title,
        "module_id": l.get("module_id", ""),
        "difficulty": l.get("difficulty", "Beginner"),
        "source_file": fname,
        "raw_markdown": text,
        "sections": sections,
        "prerequisites": prereqs,
        "unlocks": unlocks,
    }

(DATA_OUT / "curriculum.json").write_text(
    json.dumps({"modules": manifest["modules"], "lessons": lessons_meta, "dag": dag}, indent=2),
    encoding="utf-8",
)
(DATA_OUT / "lessons_content.json").write_text(
    json.dumps(lessons_content),
    encoding="utf-8",
)

# 3. Compile MCQs, Storyboards, Labs, Sources, Datasets, Cleaning Log
for name in [
    "master_mcq_bank.json",
    "comic_and_doodle_storyboards.json",
    "interactive_lab_specifications.json",
    "source_registry.json",
    "dataset_catalog.json",
    "cleaning_decision_log.json",
]:
    src = ROOT / name
    if src.exists():
        (DATA_OUT / name).write_text(src.read_text(encoding="utf-8"), encoding="utf-8")

# 4. Compile SQL schema & analytical queries
schema_sql = (ROOT / "schema_and_seed.sql").read_text(encoding="utf-8")
analytical_sql = (ROOT / "analytical_queries.sql").read_text(encoding="utf-8")
# Parse named queries from analytical_queries.sql
sql_templates = []
blocks = re.split(r"\n(?=-- =+|-- \d+\.|-- q\d)", analytical_sql)
for idx, b in enumerate(blocks):
    b = b.strip()
    if not b or "SELECT" not in b.upper():
        continue
    first_line = b.splitlines()[0].lstrip("- ").strip()
    sql_templates.append({
        "id": f"Q{idx+1}",
        "title": first_line[:90] if first_line else f"Analytical Query {idx+1}",
        "sql": b,
    })

(DATA_OUT / "sql_bundle.json").write_text(
    json.dumps({"schema_sql": schema_sql, "templates": sql_templates}, indent=2),
    encoding="utf-8",
)

# 5. Compile Dataset Previews (first 100 rows of raw/clean orders + first 50 of others)
dataset_previews = {}
for csv_file in sorted(ROOT.glob("bazaarpulse_*.csv")):
    with csv_file.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        rows = []
        limit = 120 if "orders" in csv_file.name else 50
        for i, row in enumerate(reader):
            if i < limit:
                rows.append(row)
        f.seek(0)
        total_rows = sum(1 for _ in f) - 1
    dataset_previews[csv_file.name] = {
        "filename": csv_file.name,
        "columns": reader.fieldnames or [],
        "total_rows": total_rows,
        "sample_rows": rows,
    }

(DATA_OUT / "dataset_previews.json").write_text(
    json.dumps(dataset_previews),
    encoding="utf-8",
)

# 6. Compile Markdown Reference & Experience Docs
md_docs = {}
for doc_name in [
    "glossary.md",
    "character_bible_and_story_arcs.md",
    "visual_analogies_catalog.md",
    "virtual_workplace_tickets.md",
    "portfolio_projects.md",
    "case_and_sql_interviews.md",
    "practical_exercises.md",
    "bazaarpulse_bi_dashboard_spec.md",
    "role_pathways.md",
    "diagnostic_assessment.md",
    "AUDIT_REPORT.md",
    "prerequisite_dag.md",
]:
    p = ROOT / doc_name
    if p.exists():
        md_docs[doc_name] = p.read_text(encoding="utf-8")

(DATA_OUT / "reference_docs.json").write_text(
    json.dumps(md_docs),
    encoding="utf-8",
)

print(f"Compiled {len(lessons_meta)} lessons, {len(sql_templates)} SQL templates, {len(dataset_previews)} datasets, {len(md_docs)} reference docs into web/src/data/")
