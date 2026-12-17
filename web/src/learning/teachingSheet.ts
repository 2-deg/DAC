export type Grid = Record<string,string>
export const columns='ABCDEF'.split('')
export const rows=[1,2,3,4,5]
const reference=/(\$?)([A-Z]+)(\$?)([1-9]\d*)/g
const refToken=/^\$?[A-Z]+\$?[1-9]\d*$/
const valid=(id:string)=>/^[A-F][1-5]$/.test(id)
export const starter:Grid={C2:'840',C3:'1250',C4:'400',D2:'=C2*F1',D3:'=C3*F2',D4:'=C4*F3',E5:'=D2+D3+D4',F1:'.12',F3:'Fee notes'}
export function relocate(source:string,dx:number,dy:number){return !source.startsWith('=')?source:source.replace(reference,(_,lockC,col,lockR,row)=>{const c=col.length===1?col.charCodeAt(0)-65:-100;const next=`${columns[c+(lockC?0:dx)]??''}${Number(row)+(lockR?0:dy)}`;return valid(next)?`${lockC}${next[0]}${lockR}${next.slice(1)}`:'#REF!'})}
export function precedents(source:string){return source.startsWith('=')?[...new Set([...source.matchAll(reference)].map(m=>m[2]+m[4]))].filter(valid):[]}
export function related(grid:Grid,id:string,direction:'up'|'down'){const found=new Set<string>();const walk=(key:string)=>{const immediate=direction==='up'?precedents(grid[key]??''):Object.keys(grid).filter(k=>precedents(grid[k]).includes(key));for(const next of immediate)if(!found.has(next)&&next!==id){found.add(next);walk(next)}};walk(id);return [...found]}
export function value(grid:Grid,id:string,path=new Set<string>()):number|string{
 if(!valid(id))return '#REF!';if(path.has(id))return '#CYCLE!'
 const raw=(grid[id]??'').trim();if(!raw)return 0;if(!raw.startsWith('='))return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)?Number(raw):raw
 if(raw.includes('#REF!'))return '#REF!'
 const input=raw.slice(1).replace(/\s/g,'');if(input.length>180)return '#VALUE!'
 const tokens=input.match(/\$?[A-Z]+\$?[1-9]\d*|\d+(?:\.\d*)?|\.\d+|[()+*/-]/g)??[]
 if(tokens.join('')!==input)return '#VALUE!'
 let ix=0;const visited=new Set(path).add(id)
 function atom():number{const t=tokens[ix++];if(t==='('){const n=expr();if(tokens[ix++]!==')')throw '#VALUE!';return n}if(t==='-'||t==='+')return (t==='-'?-1:1)*atom();if(refToken.test(t)){const v=value(grid,t.replace(/\$/g,''),visited);if(typeof v==='string')throw /^#(?:REF!|VALUE!|DIV\/0!|CYCLE!)$/.test(v)?v:'#VALUE!';return v}if(t&&/^\d|^\.\d/.test(t))return Number(t);throw '#VALUE!'}
 function term(){let v=atom();while(tokens[ix]==='*'||tokens[ix]==='/'){const op=tokens[ix++],b=atom();if(op==='/'&&b===0)throw '#DIV/0!';v=op==='*'?v*b:v/b}return v}
 function expr(){let v=term();while(tokens[ix]==='+'||tokens[ix]==='-'){const op=tokens[ix++],b=term();v=op==='+'?v+b:v-b}return v}
 try{const n=expr();return ix===tokens.length&&Number.isFinite(n)?n:'#VALUE!'}catch(e){return typeof e==='string'?e:'#VALUE!'}
}
