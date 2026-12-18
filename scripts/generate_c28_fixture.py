"""Profile the shipped CSV as published, without changing its rows."""
import argparse
import csv
import json
from pathlib import Path
import statistics

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
with (root/'web/public/assets/datasets/bazaarpulse_orders_raw.csv').open(newline='',encoding='utf-8') as handle:
    records=list(csv.DictReader(handle))
unique=list({tuple(row.items()):row for row in records}.values())
profiles=[]
for name,rows in [('As shipped',records),('Exact duplicates removed',unique)]:
    known=[float(r['rating']) for r in rows if r['rating']!='']
    mean=statistics.mean(known)
    filled=[float(r['rating']) if r['rating'] else mean for r in rows]
    bands=[]
    for limit in [24,28,32,36]:
        counts=[]
        for slow in [False,True]:
            items=[r for r in rows if (float(r['delivery_minutes'])>limit)==slow]
            counts.append(dict(rows=len(items),missing=sum(not r['rating'] for r in items),examples=[[r['order_id'],r['city'],float(r['delivery_minutes']),float(r['rating']) if r['rating'] else None] for r in sorted(items,key=lambda r:(bool(r['rating']),r['order_id']))[:4]]))
        bands.append(dict(limit=limit,counts=counts))
    profiles.append(dict(name=name,count=len(rows),missing=len(rows)-len(known),uniqueOrders=len({r['order_id'] for r in rows}),mean=mean,variance=statistics.variance(known),filledVariance=statistics.variance(filled),bins=[known.count(i) for i in range(1,6)],bands=bands))
assert (profiles[0]['count'],profiles[0]['missing'],profiles[1]['missing'])==(512,87,85)
assert [(b['rows'],b['missing']) for b in profiles[0]['bands'][2]['counts']]==[(479,66),(33,21)]
path=root/'web/src/learning/c28-profile.json';text=json.dumps(profiles,indent=2)+'\n'
if args.check:assert path.read_text()==text
else:path.write_text(text)
