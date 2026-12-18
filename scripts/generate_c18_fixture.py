"""Check authored predicates and capture their row-level SQLite truth values."""
import argparse
import json
from pathlib import Path
import sqlite3

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
conditions = ["coupon_code != 'WELCOME10'", "coupon_code IS NULL", "COALESCE(coupon_code, '') != 'WELCOME10'", "coupon_code IS NOT 'WELCOME10'", "NOT (coupon_code = 'WELCOME10')"]
with sqlite3.connect((root / 'web/public/assets/bazaarpulse.db').as_uri() + '?mode=ro', uri=True) as db:
    source = db.execute('SELECT order_id, coupon_code FROM orders ORDER BY order_id').fetchall()
    stages = []
    for predicate in conditions:
        evaluations = db.execute(f'SELECT {predicate} FROM orders ORDER BY order_id').fetchall()
        results = [v for (v,) in evaluations]
        survivors = [v for (v,) in db.execute(f'SELECT order_id FROM orders WHERE {predicate} ORDER BY order_id')]
        assert survivors == [i for (i, _), yes in zip(source, results) if yes == 1]
        stages.append(dict(predicate=predicate, results=results, survivors=survivors))
    counts = db.execute('SELECT COUNT(*), COUNT(coupon_code) FROM orders').fetchone()
    assert counts == (8, 4) and [len(s['survivors']) for s in stages] == [1,4,5,5,1]
path = root / 'web/src/learning/c18-filter.json'
result = json.dumps(dict(source=source, stages=stages, counts=counts), indent=2) + '\n'
if args.check:
    assert path.read_text() == result, 'C18 fixture is stale'
else:
    path.write_text(result)
