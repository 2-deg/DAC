"""Verify C19 join and aggregation stages against the shipped SQLite file."""
import argparse
import json
from pathlib import Path
import sqlite3

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
with sqlite3.connect((root / 'web/public/assets/bazaarpulse.db').as_uri() + '?mode=ro', uri=True) as db:
    def run(query):
        return db.execute(query).fetchall()
    customers = run('SELECT customer_id, full_name, city FROM customers ORDER BY customer_id')
    orders = run('SELECT order_id, customer_id, status, coupon_code FROM orders ORDER BY order_id')
    prefix = 'SELECT c.customer_id, c.full_name, o.order_id, o.status FROM customers c '
    key = ' ON c.customer_id = o.customer_id'
    joins = []
    for title, clause in [
            ('Inner', 'INNER JOIN orders o'+key), ('Left', 'LEFT JOIN orders o'+key),
            ('Right', 'RIGHT JOIN orders o'+key), ('Full outer', 'FULL OUTER JOIN orders o'+key),
            ('Cross', 'CROSS JOIN orders o'), ('Left + WHERE', 'LEFT JOIN orders o'+key+" WHERE o.status = 'Delivered'"),
            ('Left + ON', 'LEFT JOIN orders o'+key+" AND o.status = 'Delivered'"),
            ('Anti-join', 'LEFT JOIN orders o'+key+' WHERE o.order_id IS NULL'),
            ('Composite key pair', 'LEFT JOIN orders o'+key+" AND substr(c.signup_date,1,7)=substr(o.order_date,1,7)"),
            ('NULL key equality', 'LEFT JOIN orders o ON c.referral_code = o.coupon_code')]:
        sql = prefix+clause+' ORDER BY c.customer_id, o.order_id'
        joins.append(dict(title=title, sql=sql, rows=run(sql)))
    assert [len(j['rows']) for j in joins] == [8, 9, 8, 9, 40, 7, 8, 1, 5, 5]
    assert joins[7]['rows'][0][:2] == (5, 'Kabir Das')
    detail = 'FROM orders o JOIN customers c ON o.customer_id=c.customer_id'
    results = []
    for filtered in (False, True):
        where = " WHERE o.status='Delivered'" if filtered else ''
        for multi in (False, True):
            group = 'c.city, o.status' if multi else 'c.city'
            select = f"SELECT {group}, COUNT(*), COUNT(o.coupon_code), COUNT(DISTINCT o.coupon_code), COUNT(*) FILTER (WHERE o.status='Delivered'), MIN(o.order_id), MAX(o.order_id) "
            sql = select + detail + where + ' GROUP BY '+group
            grouped = run(sql+' ORDER BY '+group)
            for having in (False,True):
                suffix = ' HAVING COUNT(*) >= 2' if having else ''
                final = run(sql+suffix+' ORDER BY '+group+' LIMIT 2')
                having_rows = run(sql+suffix+' ORDER BY '+group)
                assert final == having_rows[:2]
                results.append(dict(filtered=filtered, multi=multi, having=having, grouped=grouped, retained=having_rows, final=final, sql=sql+suffix+' ORDER BY '+group+' LIMIT 2'))
    self_rows = run('SELECT child.category_name, parent.category_name FROM category_hierarchy child LEFT JOIN category_hierarchy parent ON child.parent_category_id = parent.category_id ORDER BY child.category_id')
    items = run('SELECT order_item_id, quantity, unit_price_paid FROM order_items WHERE order_id=1001 ORDER BY order_item_id')
    assert items == [(1,2,540),(2,1,405)]
path = root / 'web/src/learning/c19-joins.json'
result = json.dumps(dict(customers=customers, orders=orders, joins=joins, aggregation=results, items=items, selfRows=self_rows, minSqlite='3.39'), indent=2) + '\n'
if args.check:
    assert path.read_text() == result, 'C19 query snapshots are stale'
else:
    path.write_text(result)
