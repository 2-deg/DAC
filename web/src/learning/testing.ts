export type Tail = 'two'|'upper'|'lower'
const coeff=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7]
function logGamma(x:number){const z=x-1;const sum=coeff.reduce((s,c,i)=>s+c/(z+i+1),.9999999999998099),t=z+7.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(sum)}
export function student(df:number){const norm=Math.exp(logGamma((df+1)/2)-logGamma(df/2))/Math.sqrt(df*Math.PI);const density=(x:number)=>norm*Math.pow(1+x*x/df,-(df+1)/2);return {density,cdf:(x:number)=>{
 // Integrate the smaller tail using u=atan(t); finite integration domain.
 const a=Math.atan(Math.abs(x)),b=Math.PI/2,n=128,h=(b-a)/n;let sum=0;
 for(let i=0;i<n;i++){const u=a+(i+.5)*h,v=Math.cos(u);sum+=density(Math.tan(u))/(v*v)}
 const tail=Math.max(0,Math.min(.5,h*sum));return x===0?.5:x<0?tail:1-tail;
 }}}
export function quantile(cdf:(x:number)=>number,p:number){let lo=-100,hi=100;for(let i=0;i<42;i++){const m=(lo+hi)/2;if(cdf(m)<p)lo=m;else hi=m}return (lo+hi)/2}
export function normalCdf(x:number){const z=Math.abs(x),t=1/(1+.2316419*z);const q=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x<0?q:1-q}
export function welch(n:number,a:number,b:number,sa:number,sb:number,delta:number){const va=sa*sa/n,vb=sb*sb/n;return {se:Math.sqrt(va+vb),df:(va+vb)**2/((va*va+vb*vb)/(n-1)),difference:b-a,t:(b-a-delta)/Math.sqrt(va+vb)}}
export function rejectionTrials(seed:number,shift:number,cut:number,count=800){let state=seed>>>0;const rng=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return (state+.5)/2**32};let rejects=0;for(let i=0;i<count;i++)if(Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng())+shift>cut)rejects++;return rejects}
