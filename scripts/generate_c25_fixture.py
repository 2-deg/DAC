"""Generate bounded pandas results offline. Requires pandas==2.3.3."""
import argparse
import json
from pathlib import Path
import platform
import pandas as pd

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
assert pd.__version__=='2.3.3'
pd.options.mode.copy_on_write=True
src=json.loads((root/'web/src/learning/c13-orders.json').read_text())

def clean(v):
    if pd.isna(v): return None
    return v.item() if hasattr(v,'item') else v

def frame(d):
    if isinstance(d,pd.Series):
        return dict(kind='Series',shape=list(d.shape),index=[clean(v) for v in d.index],columns=[str(d.name or 'value')],dtypes=[str(d.dtype)],rows=[[clean(v)] for v in d])
    if isinstance(d,pd.DataFrame):
        return dict(kind='DataFrame',shape=list(d.shape),index=[clean(v) for v in d.index],columns=[str(v) for v in d.columns],dtypes=[str(v) for v in d.dtypes],rows=[[clean(v) for v in row] for row in d.itertuples(index=False,name=None)])
    return dict(kind=type(d).__name__,shape=[],index=[],columns=[],dtypes=[],rows=[],scalar=clean(d))

raw=pd.DataFrame([dict(order=r['order'],city=r['city'],status=r['status'],net_paise=str(r['netPaise'])) for r in src],index=[10,2,30,40,50,60,70,80]).astype({'order':'string','city':'string','status':'string','net_paise':'string'})
frames=[raw,raw.iloc[::-1],raw.set_axis([10,2,2,40,50,60,70,80])]
selection=[]
for d in frames:
    results={}
    for key,fn in [('loc2',lambda:d.loc[2]),('iloc2',lambda:d.iloc[2]),('locspan',lambda:d.loc[10:40]),('ilocspan',lambda:d.iloc[0:3]),('at',lambda:d.at[2,'order']),('iat',lambda:d.iat[2,0]),('missing',lambda:d.loc[999]),('oob',lambda:d.iloc[99])]:
        try: results[key]=frame(fn())
        except (KeyError,IndexError) as e: results[key]=dict(error=type(e).__name__)
    cells=[]
    for i in range(len(d)):
        cells.append(dict(row=frame(d.iloc[i]),values=[frame(d.iat[i,j]) for j in range(len(d.columns))]))
    selection.append(dict(source=frame(d),examples=results,cells=cells,series=[frame(d[column]) for column in d],pair=frame(d[['order','net_paise']])))
assert selection[0]['examples']['loc2']['rows'][0]==['BP-1002']
assert selection[0]['examples']['iloc2']['rows'][0]==['BP-1003']
assert selection[2]['examples']['at']['kind']=='Series'
filters=[]
for missing in [False,True]:
    d=raw.copy();d['net_paise']=d.net_paise.astype('Int64')
    if missing:d.loc[2,'net_paise']=pd.NA
    masks=[('Delivered AND at least ₹1,000','(d.status == "Delivered") & (d.net_paise >= 100000)',(d.status=='Delivered')&(d.net_paise>=100000)),
           ('Mumbai OR Pune','d.city.isin(["Mumbai", "Pune"])',d.city.isin(['Mumbai','Pune'])),
           ('Not cancelled','~(d.status == "Cancelled")',~(d.status=='Cancelled')),
           ('Between ₹500 and ₹1,500','d.net_paise.between(50000, 150000)',d.net_paise.between(50000,150000)),
           ('City starts with B','d.city.str.startswith("B", na=False)',d.city.str.startswith('B',na=False)),
           ('Missing revenue','d.net_paise.isna()',d.net_paise.isna())]
    filters.append(dict(source=frame(d),results=[dict(label=label,code=code,mask=[clean(v) for v in m],result=frame(d.loc[m])) for label,code,m in masks]))
d=raw.copy();mask=(d.status=='Delivered').iloc[::-1]
assert d.loc[mask].order.tolist()==d.loc[d.status=='Delivered'].order.tolist()
errors={}
for name,fn in [('unaligned',lambda:d.loc[mask.reset_index(drop=True)]),('and',lambda:(d.status=='Delivered') and (d.city=='Mumbai')),('precedence',lambda:d.status=='Delivered' & (d.city=='Mumbai'))]:
    try: fn()
    except Exception as e: errors[name]=type(e).__name__
start=raw.copy(); chain=[('Read source','source',start)]
for name,code,op in [
 ('Enforce integer dtype','d.astype({"net_paise": "Int64"})',lambda d:d.astype({'net_paise':'Int64'})),
 ('Filter delivered','d.query("status == \'Delivered\'")',lambda d:d.query("status == 'Delivered'")),
 ('Derive rupees','d.assign(revenue=lambda x: x.net_paise / 100)',lambda d:d.assign(revenue=lambda x:x.net_paise/100)),
 ('Rename city','d.rename(columns={"city": "market"})',lambda d:d.rename(columns={'city':'market'})),
 ('Drop unused fields','d.drop(columns=["status", "net_paise"])',lambda d:d.drop(columns=['status','net_paise'])),
 ('Rank by revenue','d.sort_values("revenue", ascending=False)',lambda d:d.sort_values('revenue',ascending=False)),
 ('Reset index','d.reset_index(drop=True)',lambda d:d.reset_index(drop=True)),
 ('Reconcile through pipe','d.pipe(require_expected_total)',lambda d:d),
]:
    start=op(start)
    if name=='Reconcile through pipe': assert len(start)==7 and start.revenue.sum()==10855
    chain.append((name,code,start))
# Verify Copy-on-Write separation without relying on warning availability.
base=raw.copy();subset=base.loc[base.status=='Delivered'];subset.loc[10,'city']='Changed';assert base.loc[10,'city']=='Mumbai'
path=root/'web/src/learning/c25-frames.json'
result=dict(pandas=pd.__version__,selection=selection,filters=filters,errors=errors,aligned=frame(d.loc[mask]),maskIndex=frame(mask),chain=[dict(name=n,code=c,data=frame(d)) for n,c,d in chain])
content=json.dumps(result,separators=(',',':'))+'\n'
if args.check:
    assert path.read_text()==content
else:
    path.write_text(content)
    print(f'Generated with Python {platform.python_version()}, pandas {pd.__version__}, Copy-on-Write enabled')
