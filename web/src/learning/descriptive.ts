export const deliveryTimes = [14,16,17,18,18,19,20,21,22,95] as const

/** Linear interpolation at (n−1)p, matching the authored quartiles. */
export function describe(values: readonly number[]) {
  const sorted = [...values].sort((a,b)=>a-b)
  const n = sorted.length
  if (n<2) throw new RangeError('Sample variance needs at least two values')
  const quantile = (p:number) => {const index=(n-1)*p,lo=Math.floor(index);return sorted[lo]+(index-lo)*(sorted[Math.ceil(index)]-sorted[lo])}
  const mean = sorted.reduce((a,b)=>a+b,0)/n
  const variance = sorted.reduce((a,b)=>a+(b-mean)**2,0)/(n-1)
  const q1=quantile(.25),median=quantile(.5),q3=quantile(.75),iqr=q3-q1
  const low=q1-1.5*iqr,high=q3+1.5*iqr
  const inside=sorted.filter(x=>x>=low&&x<=high)
  const counts=new Map<number,number>()
  sorted.forEach(x=>counts.set(x,(counts.get(x)??0)+1))
  const max=Math.max(...counts.values())
  return {sorted,mean,variance,sd:Math.sqrt(variance),q1,median,q3,iqr,low,high,whiskers:[inside[0],inside.at(-1)!],p90:quantile(.9),p99:quantile(.99),modes:max===1?[]:[...counts.keys()].filter(x=>counts.get(x)===max)}
}
