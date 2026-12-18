"""Offline science fixture: NumPy 2.3.5, pandas 2.3.3, Polars 1.35.2,
SciPy 1.16.3, Statsmodels 0.14.5. No browser dependencies.
"""
import argparse
import json
from pathlib import Path
import platform
import tempfile
import numpy as np
import pandas as pd
import polars as pl
import scipy
from scipy import stats, optimize
import statsmodels
import statsmodels.api as sm

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
orders=json.loads((root/'web/src/learning/c13-orders.json').read_text())
versions=dict(python=platform.python_version(),numpy=np.__version__,pandas=pd.__version__,polars=pl.__version__,scipy=scipy.__version__,statsmodels=statsmodels.__version__)
plans=[]
with tempfile.TemporaryDirectory() as d:
    source=Path(d)/'orders.parquet'
    frame=pl.DataFrame(orders);frame.write_parquet(source)
    for group in ['city','sku']:
        for missing in [False,True]:
            adjusted=frame.with_columns(pl.when(pl.col('order')=='BP-1001').then(None).otherwise(pl.col(group)).alias(group)) if missing else frame
            adjusted.write_parquet(source)
            expression=lambda df:df.filter(pl.col('status')=='Delivered').group_by(group).agg(pl.col('netPaise').sum()).sort(group,nulls_last=True)
            lazy=expression(pl.scan_parquet(source)); result=lazy.collect()
            eager=expression(adjusted);stream=lazy.collect(engine='streaming')
            pdf=pd.DataFrame(adjusted.to_dicts());pd_result=pdf.loc[pdf.status.eq('Delivered')].groupby(group,dropna=False,as_index=False).netPaise.sum().sort_values(group,na_position='last')
            compare=[[None if pd.isna(k) else k,int(v)] for k,v in pd_result.itertuples(index=False,name=None)]
            assert result.rows()==eager.rows()==stream.rows()==list(map(tuple,compare))
            assert result['netPaise'].sum()==1085500
            plans.append(dict(group=group,missing=missing,source=adjusted.select('order',group,'status','netPaise').rows(),rows=result.rows(),pandas=compare,polarsDtypes=[str(t) for t in result.dtypes],pandasDtypes=[str(t) for t in pd_result.dtypes],optimized=lazy.explain(optimized=True).replace(str(source),'orders.parquet'),unoptimized=lazy.explain(optimized=False).replace(str(source),'orders.parquet')))
science=[]
for distribution in ['normal','t5','t20']:
    dist=stats.norm if distribution=='normal' else stats.t(int(distribution[1:]))
    for score in [0,1,2,3]:
        pvalue=float(2*dist.sf(score))
        assert abs(pvalue-2*(1-dist.cdf(score)))<1e-12
        science.append(dict(distribution=distribution,score=score,p=pvalue,critical=float(dist.ppf(.975)),density=dist.pdf(np.linspace(-4,4,81)).round(8).tolist()))
opt=optimize.minimize_scalar(lambda p:-(p-20)*(2000-25*p),bounds=(0,80),method='bounded');assert abs(opt.x-50)<1e-6
x=np.array([1,2,3,4,5,9]); design=sm.add_constant(x)
fits=[]
for last in [25,45,65]:
    y=np.array([7,12,14,21,23,last]);fit=sm.OLS(y,design).fit();independent=np.linalg.lstsq(design,y,rcond=None)[0]
    assert np.allclose(independent,fit.params) and abs(fit.resid.sum())<1e-10
    fits.append(dict(last=last,params=fit.params.tolist(),errors=fit.bse.tolist(),pvalues=fit.pvalues.tolist(),ci=fit.conf_int().tolist(),r2=fit.rsquared,adj=fit.rsquared_adj,x=x.tolist(),y=y.tolist(),fitted=fit.fittedvalues.tolist(),residual=fit.resid.tolist(),cook=fit.get_influence().cooks_distance[0].tolist(),at6=fit.get_prediction([[1,6]]).summary_frame().iloc[0].to_dict()))
def norm(v):
    if isinstance(v,float):return round(v,10)
    if isinstance(v,list):return [norm(i) for i in v]
    if isinstance(v,tuple):return [norm(i) for i in v]
    if isinstance(v,dict):return {k:norm(x) for k,x in v.items()}
    return v
path=root/'web/src/learning/c27-science.json';result=norm(dict(versions=versions,plans=plans,science=science,optimum=float(opt.x),fits=fits));text=json.dumps(result,separators=(',',':'))+'\n'
if args.check:
    old=json.loads(path.read_text());result['versions']['python']=old['versions']['python'];assert old==result
else:path.write_text(text)
