#!/usr/bin/env python3
"""Utility functions for checkpointing, metrics counting, and git milestones."""
import json
import os
import zipfile
import hashlib
import subprocess
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
CHECKPOINT_DIR = Path("/working_dir/c_26921aa52742f4f7/artifacts/file_generation/ttl=63d/intermediate/checkpoints")
OUTPUT_DIR = Path("/working_dir/c_26921aa52742f4f7/artifacts/file_generation/ttl=63d/output")

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def count_metrics():
    md_files = list(ROOT.rglob("*.md"))
    py_files = list(ROOT.rglob("*.py"))
    sql_files = list(ROOT.rglob("*.sql"))
    csv_files = list(ROOT.rglob("*.csv"))
    json_files = list(ROOT.rglob("*.json"))
    xlsx_files = list(ROOT.rglob("*.xlsx"))
    png_files = list(ROOT.rglob("*.png"))
    svg_files = list(ROOT.rglob("*.svg"))
    
    total_words = 0
    theory_words = 0
    theory_dirs = {
        "theory", "mathematics", "statistics", "excel", "sql", "python",
        "data_cleaning", "visualization", "business_intelligence",
        "business_analytics", "advanced_analytics", "data_engineering",
        "ai_and_governance"
    }
    lesson_files = 0
    for f in md_files:
        if ".git" in f.parts:
            continue
        text = f.read_text(encoding="utf-8", errors="ignore")
        wc = len(text.split())
        total_words += wc
        if len(f.relative_to(ROOT).parts) > 1 and f.relative_to(ROOT).parts[0] in theory_dirs:
            theory_words += wc
            if f.name.startswith("L"):
                lesson_files += 1

    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "total_markdown_files": len([f for f in md_files if ".git" not in f.parts]),
        "lesson_files": lesson_files,
        "total_words_all_md": total_words,
        "theory_lesson_words": theory_words,
        "python_files": len([f for f in py_files if ".git" not in f.parts]),
        "sql_files": len([f for f in sql_files if ".git" not in f.parts]),
        "csv_files": len([f for f in csv_files if ".git" not in f.parts]),
        "json_files": len([f for f in json_files if ".git" not in f.parts]),
        "xlsx_files": len([f for f in xlsx_files if ".git" not in f.parts]),
        "png_files": len([f for f in png_files if ".git" not in f.parts]),
        "svg_files": len([f for f in svg_files if ".git" not in f.parts]),
    }

def create_checkpoint(version_tag: str, final: bool = False):
    CHECKPOINT_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if final:
        zip_path = OUTPUT_DIR / "DATA_ANALYTICS_UNIVERSE_FINAL.zip"
    else:
        zip_path = CHECKPOINT_DIR / f"DATA_ANALYTICS_UNIVERSE_{version_tag}.zip"
    
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(ROOT.rglob("*")):
            if ".git" in file_path.parts or file_path.is_dir():
                continue
            arcname = Path("DATA_ANALYTICS_UNIVERSE") / file_path.relative_to(ROOT)
            zf.write(file_path, arcname)
    
    # Git commit
    try:
        subprocess.run(["git", "add", "-A"], cwd=ROOT, check=True, capture_output=True)
        subprocess.run(
            ["git", "commit", "-m", f"Milestone {version_tag} completed", "--allow-empty"],
            cwd=ROOT, check=True, capture_output=True
        )
    except Exception:
        pass
    
    metrics = count_metrics()
    metrics["checkpoint_zip"] = str(zip_path.name)
    metrics["checkpoint_size_bytes"] = zip_path.stat().st_size
    metrics["checkpoint_sha256"] = sha256_file(zip_path)
    print(json.dumps(metrics, indent=2))
    return metrics

if __name__ == "__main__":
    import sys
    tag = sys.argv[1] if len(sys.argv) > 1 else "V1"
    is_final = (tag.upper() == "FINAL")
    create_checkpoint(tag, final=is_final)
