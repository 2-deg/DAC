"""Offline workbook transformations, verified in pandas 2.3.3."""
import argparse
import json
from pathlib import Path
import pandas as pd

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
assert pd.__version__=='2.3.3'
orders=pd.DataFrame(json.loads((root/'web/src/learning/c13-orders.json').read_text())).query("status == 'Delivered'").copy()
catalog=pd.DataFrame(json.loads((root/'web/src/learning/product-catalog.json').read_text()))[['sku','name']]

def frame(d):
    def cell(v):
        if pd.isna(v):return None
        return v.item() if hasattr(v,'item') else v
    return dict(kind='DataFrame',shape=list(d.shape),index=[str(v) for v in d.index],columns=list(d.columns),dtypes=[str(t) for t in d.dtypes],rows=[[cell(v) for v in r] for r in d.itertuples(index=False,name=None)])

merge=[]
for issue in range(4):
    a=orders.copy();b=catalog.copy()
    if issue==1:b=pd.concat([b,b[b.sku=='SKU-101']],ignore_index=True)
    if issue==2:b=b[b.sku!='SKU-103']
    if issue==3:
        a.loc[a.index[0],'sku']=pd.NA
        b.loc[b.index[0],'sku']=pd.NA
    for validate in [False,True]:
        try:
            d=a.merge(b,how='left',on='sku',indicator=True,validate='many_to_one' if validate else None)
            merge.append(dict(issue=issue,validate=validate,data=frame(d[['order','sku','name','netPaise','_merge']]),total=int(d.netPaise.sum())))
        except pd.errors.MergeError:
            merge.append(dict(issue=issue,validate=validate,error='MergeError'))
assert [r.get('total') for r in merge] == [1085500,1085500,1193500,None,1085500,1085500,1085500,1085500]
groups=[]
for missing in [False,True]:
    a=orders.copy()
    if missing:a.loc[a.index[0],'city']=pd.NA
    for include in [False,True]:
        g=a.groupby('city',dropna=not include)
        summary=g.agg(orders=('order','nunique'),netPaise=('netPaise','sum')).reset_index()
        enriched=a.assign(cityTotal=g.netPaise.transform('sum').astype('Int64'))
        kept=g.filter(lambda d:len(d)>=2)
        groups.append(dict(missing=missing,include=include,summary=frame(summary),transform=frame(enriched[['order','city','netPaise','cityTotal']]),filtered=frame(kept[['order','city','netPaise']]),source=frame(a[['order','city','netPaise']]),total=int(summary.netPaise.sum())))
selected=orders.assign(day=pd.to_datetime(orders.date).dt.day)
wide=selected.pivot_table(index='city',columns='day',values='netPaise',aggfunc='sum').reset_index()
wide.columns=[str(c) for c in wide.columns]
long=wide.melt(id_vars='city',var_name='day',value_name='netPaise').dropna()
assert long.netPaise.sum()==orders.netPaise.sum()
s=orders.assign(date=pd.to_datetime(orders.date)).set_index('date').sort_index().netPaise
roll=pd.DataFrame(dict(netPaise=s,previous=s.shift(),rowMean=s.rolling(3,min_periods=1).mean(),dayMean=s.rolling('3D').mean())).reset_index();roll.date=roll.date.dt.strftime('%Y-%m-%d')
resample=s.resample('D').sum(min_count=1).rename('netPaise').reset_index();resample.date=resample.date.dt.strftime('%Y-%m-%d')
path=root/'web/src/learning/c26-pandas.json'
content=json.dumps(dict(merge=merge,groups=groups,wide=frame(wide),long=frame(long),roll=frame(roll),daily=frame(resample)),separators=(',',':'))+'\n'
if args.check:assert path.read_text()==content
else:path.write_text(content)
