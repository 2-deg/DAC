"""Run bounded NumPy teaching examples offline (requires numpy==2.3.5)."""
import argparse
import json
from pathlib import Path
import numpy as np

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
orders=json.loads((root/'web/src/learning/c13-orders.json').read_text())
by_city=lambda city: [o['netPaise']//100 for o in orders if o['city']==city and o['status']=='Delivered']
base=np.array([by_city('Mumbai'),by_city('Bengaluru')+[0]],dtype=np.int64)
# Values are actual workbook revenues; 0 is explicitly a teaching padding cell.
rates=np.array([100,90,80])
variants=[]
for name, rhs in [('Column factors',rates),('Row factors',np.array([[100],[80]])),('Scalar factor',np.array(90)),('Incompatible shape',np.array([100,80]))]:
    try:
        # Exact integer hundredths avoid binary currency artefacts.
        values=base*rhs
        variants.append(dict(name=name,shape=list(rhs.shape),operand=rhs.tolist(),values=values.tolist(),cols=values.sum(axis=0).tolist(),rows=values.sum(axis=1).tolist(),flat=values.reshape(3,2).tolist(),thresholds={str(t):(values>=t*100).tolist() for t in [0,500,1000,2000,3000]}))
    except ValueError:
        variants.append(dict(name=name,shape=list(rhs.shape),operand=rhs.tolist(),error='ValueError'))
assert variants[0]['values'][0]==[108000,273600,162000] and variants[-1]['error']=='ValueError'
a=np.array([1080,3040,2025]);v=a[:2];v[0]=999
b=np.array([1080,3040,2025]);w=b[:2].copy();w[0]=999
missing=np.array([10.,20.,np.nan]);assert np.isnan(missing.mean()) and np.nanmean(missing)==15
path=root/'web/src/learning/c24-numpy.json'
content=json.dumps(dict(base=base.tolist(),variants=variants,sliceView=a.tolist(),sliceCopy=b.tolist(),mean='nan',nanmean=float(np.nanmean(missing))),indent=2)+'\n'
if args.check:
    assert path.read_text()==content, 'C24 NumPy fixture is stale'
else:
    path.write_text(content)
