"""Rebuild C30: pandas quantiles, Decimal reconciliation and actual SQLite joins."""
import argparse
import json
import platform
import sqlite3
from decimal import Decimal
from pathlib import Path
import pandas as pd

root = Path(__file__).resolve().parents[1]
frame = pd.read_csv(root/'web/public/assets/datasets/bazaarpulse_orders_clean.csv', dtype={'order_value_inr': str})
values = pd.to_numeric(frame.order_value_inr)
q1, q3 = values.quantile([.25,.75]); fence = q3+1.5*(q3-q1)
corporate = frame.is_high_value_b2b
assert frame.loc[corporate,'order_id'].tolist() == ['BP-10100','BP-10350']

def summary(mask):
    selected = frame.loc[mask]
    total = sum(map(Decimal,selected.order_value_inr))
    return [len(selected), f'{total:,.2f}', f'{total/len(selected):,.2f}', f'{pd.to_numeric(selected.order_value_inr).median():,.2f}']

contracts = []
with sqlite3.connect(':memory:') as db:
    db.executescript('''CREATE TABLE orders(id TEXT, promo TEXT, amount INTEGER);
CREATE TABLE promos(code TEXT, quarter INTEGER);
INSERT INTO orders VALUES ('O1','SAVE',100),('O2','SAVE',150),('O3','NONE',50);
INSERT INTO promos VALUES ('SAVE',1),('SAVE',2);''')
    for label,predicate in [('Code only','o.promo=p.code'),('Code + confirmed quarter','o.promo=p.code AND p.quarter=2')]:
        result = db.execute(f'SELECT o.id,o.amount,p.quarter FROM orders o LEFT JOIN promos p ON {predicate} ORDER BY o.id,p.quarter').fetchall()
        contracts.append(dict(label=label,rows=result,total=sum(r[1] for r in result),unique=len({r[0] for r in result})))
assert [(len(c['rows']),c['total']) for c in contracts] == [(5,550),(3,300)]
features = [('cart_value','10:03'),('payment_attempt_count','10:05'),('refund_reason','13:12'),('next_week_demand','2026-08-22T00:00')]
from datetime import datetime
observed = [(name, datetime.fromisoformat(at if 'T' in at else '2026-08-15T'+at)) for name,at in features]
cutoffs = [datetime.fromisoformat('2026-08-15T'+t) for t in ('10:04','10:05')]
timeline = [[(name,at.isoformat(timespec='minutes'),at<=cut) for name,at in observed] for cut in cutoffs]
assert [[r[2] for r in state] for state in timeline] == [[True,False,False,False],[True,True,False,False]]
out = dict(versions=f'CPython {platform.python_version()}, pandas {pd.__version__}, SQLite {sqlite3.sqlite_version}',fence=f'{fence:,.2f}', flagged=int((values>fence).sum()), summary=[summary(values.notna()),summary(~corporate),summary(values<=fence)], corporate=frame.loc[corporate,['order_id','city','order_value_inr']].values.tolist(), contracts=contracts, timeline=timeline)
assert sum(map(Decimal,frame.loc[corporate,'order_value_inr'])) == Decimal('100900.00')
p=root/'web/src/learning/c30-contracts.json'; text=json.dumps(out,indent=2)+'\n'; parser=argparse.ArgumentParser(); parser.add_argument('--check',action='store_true')
if parser.parse_args().check: assert p.read_text()==text
else: p.write_text(text)
