"""Verify retention, ordered event reach, and physical plans for the shipped database."""
import argparse
import json
from pathlib import Path
import sqlite3

root = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument('--check', action='store_true')
args = p.parse_args()
with sqlite3.connect((root/'web/public/assets/bazaarpulse.db').as_uri()+'?mode=ro',uri=True) as db:
    def run(sql):
        return db.execute(sql).fetchall()
    cohorts = run('''WITH activity AS (SELECT DISTINCT customer_id, strftime('%Y-%m',order_date) AS month FROM orders WHERE status='Delivered'),
    firsts AS (SELECT customer_id, MIN(month) AS cohort FROM activity GROUP BY customer_id)
    SELECT cohort, (CAST(substr(month,1,4) AS INTEGER)-CAST(substr(cohort,1,4) AS INTEGER))*12
      + CAST(substr(month,6,2) AS INTEGER)-CAST(substr(cohort,6,2) AS INTEGER) AS offset,
      a.customer_id FROM activity a JOIN firsts f USING(customer_id) ORDER BY cohort,offset,a.customer_id''')
    assert [(m,d,sum(1 for a,b,_ in cohorts if (a,b)==(m,d))) for m,d in sorted({(a,b) for a,b,_ in cohorts})] == [('2026-01',0,2),('2026-01',1,1),('2026-01',2,1),('2026-02',0,2),('2026-02',1,1)]
    event_types=['view_product','add_to_cart','checkout','purchase']
    events=run('SELECT user_id, session_id, event_name, event_ts FROM app_events ORDER BY event_ts, event_id')
    reaches=[ [r[0] for r in db.execute('SELECT DISTINCT user_id FROM app_events WHERE event_name=? ORDER BY user_id',(name,))] for name in event_types]
    heads=['SELECT DISTINCT e0.user_id FROM app_events e0']
    joins=[]
    strict=[]
    for i,e in enumerate(event_types):
        if i:
            joins.append(f"JOIN app_events e{i} ON e{i}.user_id=e0.user_id AND e{i}.session_id=e0.session_id AND e{i}.event_ts>e{i-1}.event_ts AND e{i}.event_name='{e}'")
        query=' '.join(heads+joins)+" WHERE e0.event_name='view_product' ORDER BY e0.user_id"
        strict.append([r[0] for r in run(query)])
    assert [len(s) for s in reaches] == [4,3,2,1] and strict==reaches
    plans={}
    for prefix in (False,True):
        for wrapped in (False,True):
            date="strftime('%Y-%m', order_date) = '2026-02'" if wrapped else "order_date >= '2026-02-01' AND order_date < '2026-03-01'"
            sql='SELECT order_id, customer_id, order_date, status FROM orders WHERE '+('customer_id = 1 AND ' if prefix else '')+date+' ORDER BY customer_id, order_date, order_id'
            plans[f'{int(prefix)}:{int(wrapped)}']=dict(sql=sql, rows=run(sql), plan=[r[-1] for r in run('EXPLAIN QUERY PLAN '+sql)])
    for i in range(2):
        assert plans[f'{i}:0']['rows']==plans[f'{i}:1']['rows']
    assert 'order_date>?' in ' '.join(plans['1:0']['plan']) and 'order_date>?' not in ' '.join(plans['1:1']['plan'])
path=root/'web/src/learning/c22-analytics.json'
content=json.dumps(dict(cohorts=cohorts,eventTypes=event_types,events=events,reaches=reaches,strict=strict,plans=plans,sqlite=sqlite3.sqlite_version),indent=2)+'\n'
if args.check:
    original=json.loads(path.read_text()); fresh=json.loads(content)
    # Planner text can differ by version; require exact snapshots in the generating version.
    if original['sqlite']!=fresh['sqlite']:
        fresh['sqlite']=original['sqlite']
        for key in fresh['plans']:
            fresh['plans'][key]['plan']=original['plans'][key]['plan']
    assert original==fresh, 'C22 query snapshots are stale'
else:
    path.write_text(content)
