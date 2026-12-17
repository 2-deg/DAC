"""Rebuild the C13 workbook fixture without running a spreadsheet engine."""
import argparse
from decimal import Decimal
import json
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'web/src/learning/c13-orders.json'
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
with ZipFile(ROOT / 'web/public/assets/BazaarPulse_Excel_Practice.xlsx') as workbook:
    def sheet(index):
        xml = ET.fromstring(workbook.read(f'xl/worksheets/sheet{index}.xml'))
        return [{c.attrib['r'].rstrip('0123456789'): c.findtext('{*}v') or c.findtext('.//{*}t')
                 for c in row} for row in xml.findall('.//{*}row')][1:]
    prices = {row['A']: Decimal(row['C']) for row in sheet(2)}
    orders = []
    for row in sheet(1):
        net = Decimal(row['E']) * prices[row['D']] * (1 - Decimal(row['F'])) if row['G'] == 'Delivered' else 0
        orders.append(dict(order=row['A'], date=row['B'], sku=row['D'], city=row['C'], status=row['G'], netPaise=int(net*100)))
    assert len(orders) == 8 and sum(r['netPaise'] for r in orders) == 1085500
    assert sum(r['netPaise'] for r in orders if r['city'] == 'Mumbai') == 614500
result = json.dumps(orders, indent=2) + '\n'
if args.check:
    assert OUTPUT.read_text() == result, 'C13 workbook fixture is out of date'
else:
    OUTPUT.write_text(result)
