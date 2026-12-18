"""Capture fixed, repository-owned teaching programs with CPython; no user code."""
import argparse
import contextlib
import io
import json
from pathlib import Path
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PROGRAM = '''from pathlib import Path
import csv, json

def line_total(record, prices):
    sku = record["sku"]
    qty = int(record["qty"])
    if qty <= 0:
        raise ValueError("quantity must be positive")
    return prices[sku] * qty

prices = {"SKU-101": 600, "SKU-102": 450}
accepted = []
errors = []
try:
    with Path(filename).open(encoding="utf-8") as source:
        for line in source:
            try:
                record = json.loads(line)
                value = line_total(record, prices)
                accepted.append((record["sku"], value))
            except (ValueError, KeyError) as error:
                errors.append(type(error).__name__)
except FileNotFoundError:
    errors.append("FileNotFoundError")
with Path("output.csv").open("w", encoding="utf-8", newline="") as target:
    writer = csv.writer(target, lineterminator="\\n")
    writer.writerow(["sku", "line_total"])
    writer.writerows(accepted)
print(sum(value for _, value in accepted), len(errors))'''
# Keep the output within the temporary directory without changing process cwd.
PROGRAM = PROGRAM.replace('Path("output.csv")', 'Path(filename).with_name("output.csv")')

def trace_case(raw, missing=False):
    frames=[]
    stdout=io.StringIO()
    def trace(frame,event,arg):
        if frame.f_code.co_filename!='lesson_c23.py':
            return None
        if frame.f_code.co_name=='<genexpr>':
            return None
        if event in ('line','return','exception'):
            scope=frame.f_locals
            visible={k:scope[k] for k in ('prices','record','sku','qty','value','accepted','errors') if k in scope}
            if 'line' in scope:
                visible['line']=scope['line'].rstrip('\n')
            frames.append(dict(line=frame.f_lineno, scope=frame.f_code.co_name, event=event,
                variables=json.loads(json.dumps(visible)), output=stdout.getvalue(),
                detail=arg[0].__name__ if event=='exception' else str(arg) if event=='return' and arg is not None else ''))
        return trace
    with tempfile.TemporaryDirectory() as folder:
        source=Path(folder)/'inbound.jsonl'
        if not missing:
            source.write_text(raw,encoding='utf-8')
        with contextlib.redirect_stdout(stdout):
            old=sys.gettrace()
            try:
                sys.settrace(trace)
                exec(compile(PROGRAM,'lesson_c23.py','exec'),{'filename':str(source)})
            finally:
                sys.settrace(old)
        output=(source.parent/'output.csv').read_text()
    return dict(raw=raw,frames=frames,csv=output,terminal=stdout.getvalue())

raw='{"sku":"SKU-101","qty":"2"}\n{"sku":"SKU-102","qty":"two"}\n{"sku":"SKU-101",\n'
examples=[trace_case(raw),trace_case(raw.replace('"two"','"2"').replace('{"sku":"SKU-101",\n','{"sku":"SKU-101","qty":1}\n')),trace_case('',True)]
assert [x['terminal'].strip() for x in examples]==['1200 2','2700 0','0 1']
assert any(s['detail']=='JSONDecodeError' for s in examples[0]['frames'])

def aliases(mode):
    from copy import deepcopy
    a=[['SKU-101',2]]
    b=a if mode==0 else a.copy() if mode==1 else deepcopy(a)
    b[0][1]+=1
    return dict(sameList=a is b,sameRow=a[0] is b[0],a=a,b=b)
assert [aliases(i)['a'][0][1] for i in range(3)]==[3,3,2]
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
path=ROOT/'web/src/learning/c23-python.json'
content=json.dumps(dict(code=PROGRAM.splitlines(),examples=examples,alias=[aliases(i) for i in range(3)]),separators=(',',':'))+'\n'
if args.check:
    assert path.read_text()==content, 'C23 Python trace is stale'
else:
    path.write_text(content)
