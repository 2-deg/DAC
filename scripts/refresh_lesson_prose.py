"""Refresh only a selected lesson's canonical section text from its Markdown source."""
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
path = root / 'web/src/data/lessons_content.json'
raw = path.read_text()
records = json.loads(raw)
for lesson_id in sys.argv[1:]:
    record = records[lesson_id]
    source = (root / record['source_file']).read_text()
    parts = re.split(r'^## (.+)$', source, flags=re.M)
    sections = [{'heading': 'Overview', 'body': parts[0].strip()}]
    sections.extend({'heading': heading.strip(), 'body': body.strip()}
                    for heading, body in zip(parts[1::2], parts[2::2]))
    for section in sections:
        section["body"] = re.sub(r"\$\$[\s\S]+?\$\$|\$[^$\n]+?\$",
                                 lambda m: re.sub(r"\\{2}(?=[A-Za-z%])", lambda _: "\\", m[0]), section["body"])
    assert [s['heading'] for s in sections] == [s['heading'] for s in record['sections']]
    old = json.dumps(record, ensure_ascii=True)
    assert raw.count(old) == 1
    record['sections'] = sections
    raw = raw.replace(old, json.dumps(record, ensure_ascii=True), 1)
path.write_text(raw)
