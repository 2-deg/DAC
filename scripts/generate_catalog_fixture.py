"""Read the four actual Product_Catalog rows for C14 and later workbook scenes."""
import argparse
import json
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
with ZipFile(root / 'web/public/assets/BazaarPulse_Excel_Practice.xlsx') as book:
    workbook = ET.fromstring(book.read('xl/workbook.xml'))
    assert workbook.findall('.//{*}sheet')[1].attrib['name'] == 'Product_Catalog'
    xml = ET.fromstring(book.read('xl/worksheets/sheet2.xml'))
    records = []
    for row in xml.findall('.//{*}row')[1:]:
        sku, name, price, category = [c.findtext('{*}v') or c.findtext('.//{*}t') for c in row]
        records.append(dict(sku=sku, name=name, price=int(price), category=category, row=int(row.attrib['r'])))
    assert [r['sku'] for r in records] == sorted({r['sku'] for r in records})
    assert next(r['price'] for r in records if r['sku']=='SKU-103') == 800
path = root / 'web/src/learning/product-catalog.json'
result = json.dumps(records, indent=2) + '\n'
if args.check:
    assert path.read_text() == result, 'Catalog fixture differs from workbook'
else:
    path.write_text(result)
