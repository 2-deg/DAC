"""Verify window results and frame membership against shipped SQLite rows."""
import argparse
import json
from pathlib import Path
import sqlite3

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
base = """WITH ledger AS (
  SELECT o.order_id, o.customer_id, o.order_date,
         SUM(i.quantity*i.unit_price_paid) AS revenue
  FROM orders o JOIN order_items i USING (order_id)
  WHERE o.status='Delivered'
  GROUP BY o.order_id, o.customer_id, o.order_date
)"""
frames = ['ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
          'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW',
          'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
          'RANGE BETWEEN 2 PRECEDING AND CURRENT ROW',
          'GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW']
with sqlite3.connect((root / 'web/public/assets/bazaarpulse.db').as_uri()+'?mode=ro', uri=True) as db:
    variants = {}
    for partition in ('customer', 'all'):
        p = 'PARTITION BY customer_id ' if partition == 'customer' else ''
        for ordering in ('date', 'reverse', 'revenue'):
            ordered = {'date':'order_date, order_id', 'reverse':'order_date DESC, order_id DESC', 'revenue':'revenue DESC, order_id'}[ordering]
            for mode, frame in enumerate(frames):
                if mode == 3 and ordering != 'date':
                    continue
                sort = 'julianday(order_date)' if mode == 3 else ('revenue DESC' if mode == 4 and ordering == 'revenue' else 'order_date DESC' if mode == 4 and ordering == 'reverse' else 'order_date' if mode == 4 else ordered)
                spec = f'{p}ORDER BY {sort} {frame}'
                nav = f'{p}ORDER BY {ordered}'
                sql = base + f'''\nSELECT order_id, customer_id, order_date, revenue,
  ROW_NUMBER() OVER ({nav}), LAG(revenue) OVER ({nav}), LEAD(revenue) OVER ({nav}),
  SUM(revenue) OVER win, AVG(revenue) OVER win, GROUP_CONCAT(order_id) OVER win
FROM ledger WINDOW win AS ({spec})
ORDER BY {'customer_id, ' if p else ''}{ordered}'''
                rows = db.execute(sql).fetchall()
                for r in rows:
                    ids = set(map(int, r[-1].split(',')))
                    inputs = [o for o in rows if o[0] in ids]
                    assert sum(o[3] for o in inputs) == r[7]
                    assert abs(sum(o[3] for o in inputs)/len(inputs)-r[8]) < 1e-8
                variants[f'{partition}:{ordering}:{mode}'] = dict(spec=spec, navigation=nav, rows=rows)
    assert [r[7] for r in variants['customer:date:0']['rows'] if r[1] == 1] == [1485,2285,2855]
    grouped = db.execute(base+' SELECT customer_id, COUNT(*), SUM(revenue) FROM ledger GROUP BY customer_id ORDER BY customer_id').fetchall()
    peers = db.execute('''WITH demo(id,day,revenue) AS (VALUES ('A',0,100),('B',0,100),('C',4,80),('D',5,0))
    SELECT id, day, revenue,
      SUM(revenue) OVER(ORDER BY day,id ROWS UNBOUNDED PRECEDING),
      SUM(revenue) OVER(ORDER BY day),
      AVG(revenue) OVER(ORDER BY day,id ROWS 2 PRECEDING),
      AVG(revenue) OVER(ORDER BY day RANGE 2 PRECEDING),
      LAST_VALUE(revenue) OVER(ORDER BY day,id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
    FROM demo ORDER BY day,id''').fetchall()
    assert peers[0][3:5] == (100,200) and peers[2][5:7] == (280/3,80)
    ranking = {}
    for b in (0,80,100,120):
        for c in (0,80,100,120):
            sql = '''WITH demo(id,revenue) AS (VALUES ('A',100),('B',?),('C',?),('D',0))
            SELECT id,revenue,ROW_NUMBER() OVER(ORDER BY revenue DESC,id),
              RANK() OVER peers,DENSE_RANK() OVER peers,
              NTILE(2) OVER(ORDER BY revenue DESC,id),PERCENT_RANK() OVER peers,CUME_DIST() OVER peers
            FROM demo WINDOW peers AS (ORDER BY revenue DESC) ORDER BY revenue DESC,id'''
            ranking[f'{b}:{c}'] = db.execute(sql,(b,c)).fetchall()
path = root / 'web/src/learning/c21-windows.json'
content = json.dumps(dict(variants=variants, grouped=grouped, peers=peers, ranking=ranking), separators=(',', ':'))+'\n'
if args.check:
    assert path.read_text() == content, 'C21 window fixture is stale'
else:
    path.write_text(content)
