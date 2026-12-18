#!/usr/bin/env python3
"""Derive C17 metadata and logical SQL snapshots from the shipped SQLite file."""
import argparse
import hashlib
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "web/public/assets/bazaarpulse.db"
OUT = ROOT / "web/src/learning/c17-fixture.json"
PRICE = ROOT / "web/src/learning/c17-price.json"
TABLES = ("customers", "orders", "order_items", "products", "category_hierarchy", "app_events")


def fixture(db):
    tables = []
    for name in TABLES:
        columns = db.execute("SELECT name, type, [notnull], pk FROM pragma_table_info(?)", (name,)).fetchall()
        assert columns, name
        links = db.execute('SELECT "from", [table], "to" FROM pragma_foreign_key_list(?) ORDER BY id,seq', (name,))
        tables.append(dict(name=name, fields=[dict(name=c, type=t, required=bool(required or (pk and t == "INTEGER")), pk=pk) for c,t,required,pk in columns], links=[dict(field=f, target=t, key=k) for f,t,k in links]))

    stages = []
    ctes = []
    def stage(name, description, sql, order=""):
        key = f"s{len(stages)+1}"
        ctes.append(f"{key} AS ({sql})")
        cursor = db.execute(f"WITH {', '.join(ctes)} SELECT * FROM {key} {order}")
        stages.append(dict(name=name, description=description, columns=[col[0] for col in cursor.description], rows=cursor.fetchall()))

    stage("FROM / JOIN", "Join each order to its customer. The working rows now include the city.", "SELECT o.order_id, o.customer_id, c.city, o.status FROM orders AS o JOIN customers AS c ON c.customer_id = o.customer_id", "ORDER BY order_id")
    stage("WHERE", "Remove orders that are not delivered, before grouping.", "SELECT * FROM s1 WHERE status = 'Delivered'", "ORDER BY order_id")
    stage("GROUP BY", "The grain changes: the preview shows each city group as one row and counts its member orders.", "SELECT city, COUNT(*) AS group_size FROM s2 GROUP BY city", "ORDER BY city")
    stage("HAVING", "Keep only city groups containing at least two delivered orders.", "SELECT * FROM s3 WHERE group_size >= 2", "ORDER BY city")
    stage("SELECT", "Project just the requested output columns and name the count delivered_orders.", "SELECT city, group_size AS delivered_orders FROM s4", "ORDER BY city")
    stage("ORDER BY", "Sort the result by delivered order count, largest first; ties use city.", "SELECT * FROM s5", "ORDER BY delivered_orders DESC, city")
    stage("LIMIT", "Return only the first city from the sorted result.", "SELECT * FROM s5 ORDER BY delivered_orders DESC, city LIMIT 1", "ORDER BY delivered_orders DESC, city")
    query = """SELECT c.city, COUNT(*) AS delivered_orders
FROM orders AS o
JOIN customers AS c ON c.customer_id = o.customer_id
WHERE o.status = 'Delivered'
GROUP BY c.city
HAVING COUNT(*) >= 2
ORDER BY delivered_orders DESC, c.city
LIMIT 1;"""
    assert stages[-1]['rows'] == db.execute(query).fetchall()
    assert [len(s['rows']) for s in stages] == [8,7,4,2,2,2,1]
    assert stages[-1]['rows'] == [('Mumbai', 3)]
    assert len([link for t in tables for link in t['links']]) == 5
    assert db.execute('PRAGMA foreign_key_check').fetchall() == []
    price = db.execute('SELECT oi.order_id, oi.product_id, oi.unit_price_paid, p.unit_price FROM order_items oi JOIN products p USING(product_id) WHERE order_item_id=1').fetchone()
    assert price == (1001, 101, 540, 600)
    return dict(databaseSha256=hashlib.sha256(DB.read_bytes()).hexdigest(), tables=tables, sql=dict(query=query, stages=stages), price=dict(order=price[0], product=price[1], paid=price[2], listPrice=price[3]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fail when the committed fixture differs')
    args = parser.parse_args()
    with sqlite3.connect(f"{DB.as_uri()}?mode=ro", uri=True) as db:
        data = fixture(db)
    price = data.pop('price')
    for path, portion in ((OUT, data), (PRICE, price)):
        content = json.dumps(portion, indent=2) + '\n'
        if args.check:
            assert path.read_text() == content, 'C17 fixture is stale; regenerate and re-review the database changes'
        else:
            path.write_text(content)
    print('C17: six actual tables, five foreign keys, seven verified SQL stages, one verified snapshot price')


if __name__ == '__main__':
    main()
