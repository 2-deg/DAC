"""Verify recursive traversal and equivalent SQL expressions using SQLite."""
import argparse
import json
from pathlib import Path
import sqlite3

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
base = '''WITH RECURSIVE tree(id, name, parent, depth, path, seen) AS (
  SELECT category_id, category_name, parent_category_id, 0,
         category_name, '/' || category_id || '/'
  FROM category_hierarchy WHERE parent_category_id IS NULL
  UNION ALL
  SELECT c.category_id, c.category_name, c.parent_category_id,
         t.depth + 1, t.path || ' > ' || c.category_name,
         t.seen || c.category_id || '/'
  FROM category_hierarchy c JOIN tree t ON c.parent_category_id = t.id
  WHERE t.depth < 20 AND instr(t.seen, '/' || c.category_id || '/') = 0
)'''
cte = '''WITH delivered AS (
  SELECT customer_id FROM orders WHERE status = 'Delivered'
), counts AS (
  SELECT customer_id, COUNT(*) AS n FROM delivered GROUP BY customer_id
)
SELECT c.customer_id, c.full_name, COALESCE(counts.n, 0)
FROM customers c LEFT JOIN counts USING (customer_id)
ORDER BY c.customer_id'''
subquery = '''SELECT c.customer_id, c.full_name,
  (SELECT COUNT(*) FROM orders o
   WHERE o.customer_id = c.customer_id AND o.status = 'Delivered')
FROM customers c ORDER BY c.customer_id'''
with sqlite3.connect((root / 'web/public/assets/bazaarpulse.db').as_uri()+'?mode=ro', uri=True) as db:
    def run(sql):
        return db.execute(sql).fetchall()
    recursive = base+'\nSELECT id, name, parent, depth, path FROM tree ORDER BY depth, id'
    tree = run(recursive)
    assert [r[3] for r in tree] == [0, 1, 1, 2, 2]
    assert tree[-1][4] == 'All Products > Beverages > Coffee & Tea'
    result = run(cte)
    assert result == run(subquery) and [r[-1] for r in result] == [3,1,2,1,0]
    delivered = run("SELECT order_id, customer_id FROM orders WHERE status='Delivered' ORDER BY order_id")
    counts = run("SELECT customer_id, COUNT(*) FROM orders WHERE status='Delivered' GROUP BY customer_id ORDER BY customer_id")
path = root / 'web/src/learning/c20-cte.json'
value = json.dumps(dict(tree=tree, recursive=recursive, delivered=delivered, counts=counts, result=result, cte=cte, subquery=subquery), indent=2)+'\n'
if args.check:
    assert path.read_text() == value, 'C20 SQLite results have changed'
else:
    path.write_text(value)
