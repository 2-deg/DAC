export function guarantee(p:number, fee:number, refund:number, joint:preset, position:number) {
  const lo=Math.max(0,2*p-1), hi=p, independent=p*p
  const both = joint==='independent'?independent:lo+(hi-lo)*position
  const marginalVariance=p*(1-p), variance=refund**2*marginalVariance
  const covariance=refund**2*(both-independent)
  return { mean:fee-p*refund, variance, covariance, both, lo, hi,
    correlation: (both-independent)/marginalVariance,
    lowerCorrelation:(lo-independent)/marginalVariance,
    pairVariance:Math.max(0,2*(variance+covariance)),
    mass:[1-2*p+both,2*(p-both),both].map(x=>Math.max(0,x)),
  }
}
type preset = 'independent'|'adjusted'
