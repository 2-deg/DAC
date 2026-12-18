"""Rebuild C29 static replay with CPython's csv, Decimal, datetime and zoneinfo."""
import argparse
import csv
import json
import platform
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
with (ROOT / 'web/public/assets/datasets/bazaarpulse_orders_raw.csv').open() as f:
    raw = list(csv.DictReader(f))
exact = list({tuple(r.items()): r for r in raw}.values())

def summary(rows):
    return [len(rows), len({r['order_id'] for r in rows}), sum(not r['rating'] for r in rows),
            str(sum(Decimal(r['order_value'].removeprefix('INR ')) for r in rows))]

# Separate illustrative warehouse feed. IDs are source lineage, not part of payload equality.
feed = [('W1', 'T1', 'A', 'C01', '100.00'), ('W2', 'T1', 'A', 'C01', '100.00'),
        ('W3', 'T1', 'B', 'C01', '60.00'), ('W4', 'T2', 'A', 'C01', '40.00'),
        ('W5', 'T2', 'A', 'C01', '45.00'), ('W6', 'T3', 'A', 'C02', '30.00')]
strategies = []
for name, keys, policy, note in [
    ('Exact payload', (1,2,3,4), 'first', 'Collapse proven retries. T2 still needs investigation.'),
    ('Order ID only', (1,), 'first', 'Unsafe: discards T1 line B and arbitrarily keeps one conflicting T2 value.'),
    ('Order + line', (1,2), 'review', 'Keep both T1 lines; quarantine both T2 versions until the source confirms a survivor.'),
    ('Customer ID', (3,), 'first', 'Unsafe: customers make repeat purchases; this is not transaction grain.'),
]:
    groups = {}
    for row in feed:
        groups.setdefault(tuple(row[i] for i in keys), []).append(row)
    states = {}
    for group in groups.values():
        conflict = policy == 'review' and len({r[1:] for r in group}) > 1
        for i, row in enumerate(group):
            states[row[0]] = 'Quarantine' if conflict else 'Remove' if i else 'Retain'
    kept = [r for r in feed if states[r[0]] == 'Retain']
    strategies.append(dict(name=name, note=note, counts=[len(groups), len(kept), sum(v == 'Quarantine' for v in states.values()), sum(v == 'Remove' for v in states.values()), str(sum(Decimal(r[-1]) for r in kept))], states=states))

units = []
for source, value, unit, target, factor, note in [
    ('W1', '750', 'g', 'kg', '.001', 'Divide grams by 1,000.'),
    ('W2', '1.20', 'kg', 'kg', '1', 'Already in target unit.'),
    ('W3', '2500', 'm', 'km', '.001', 'Divide metres by 1,000.'),
    ('W4', '5400', 's', 'h', None, 'Divide by 3,600; equivalent to 90 minutes.'),
    ('W5', '18', '%', 'fraction', '.01', '18 percent is 0.18, not 18.'),
    ('W6', '12', 'USD', 'INR', None, 'Request rate, rate date and reporting policy.'),
    ('W7', '750', '', 'kg', None, 'Request source unit; the magnitude is not evidence.'),
    ('W8', '23198', 'paise', 'INR', '.01', 'Within INR, divide paise by 100; no FX rate needed.'),
]:
    result = str((Decimal(value) * Decimal(factor)).normalize()) if factor else (str(Decimal(value)/3600) if unit == 's' else 'Unresolved')
    units.append([source, value, unit or 'Missing', target, result, note])

dates = []
for label, mask in [('No locale evidence', None), ('Source declares day-first', '%d/%m/%Y'), ('Source declares month-first', '%m/%d/%Y')]:
    rows = []
    for key, text in [('D1','03/04/2026'),('D2','2026-08-15'),('D3','2026-02-30'),('D4',''),('D5','2026-08-15T20:30:00+00:00')]:
        try:
            if not text: result = 'Missing · quarantine'
            elif '/' in text: result = datetime.strptime(text, mask).date().isoformat() if mask else 'Ambiguous · request convention'
            elif 'T' in text:
                dt = datetime.fromisoformat(text).astimezone(ZoneInfo('UTC'))
                result = f'{dt.isoformat()} · Kolkata day {dt.astimezone(ZoneInfo("Asia/Kolkata")).date()}'
            else: result = datetime.fromisoformat(text).date().isoformat()
        except ValueError:
            result = 'Invalid · quarantine'
        rows.append([key, text or 'Missing', result])
    dates.append(dict(label=label, rows=rows))
assert summary(raw) == [512, 500, 87, "404752.32"]
assert summary(exact) == [501, 500, 85, "396241.90"]
conflict = [[i, r["order_id"], r["order_date"], r["order_value"]] for i, r in enumerate(raw, 2) if r["order_id"] == "BP-10006"]
assert len(conflict) == 2 and conflict[0][2] != conflict[1][2]
assert dates[1]['rows'][0][2] == '2026-04-03' and dates[2]['rows'][0][2] == '2026-03-04'
assert strategies[2]['counts'][1:] == [3, 2, 1, '190.00']
output = json.dumps(dict(runtime=f'CPython {platform.python_version()}', raw=summary(raw), exact=summary(exact), conflict=conflict, feed=feed, strategies=strategies, units=units, dates=dates), indent=2, ensure_ascii=False)+'\n'
path = ROOT / 'web/src/learning/c29-quality.json'
args = argparse.ArgumentParser(); args.add_argument('--check', action='store_true')
if args.parse_args().check:
    assert path.read_text() == output, 'C29 fixture drift'
else:
    path.write_text(output)
