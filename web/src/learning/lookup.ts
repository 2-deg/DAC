/** Conceptual teaching trace, not an emulation of spreadsheet search internals. */
export function exactTrace<T>(rows: readonly T[], key: string|number, read: (r:T)=>string|number, reverse=false){
 const indexes=rows.map((_,i)=>i);if(reverse)indexes.reverse();const visited:number[]=[]
 for(const i of indexes){visited.push(i);const candidate=read(rows[i]);if(typeof candidate===typeof key&&(typeof candidate==='string'?candidate.toUpperCase()===String(key).toUpperCase():candidate===key))return {index:i,visited}}
 return {index:-1,visited}
}
export function nextSmaller<T>(rows: readonly T[], key:number, read:(row:T)=>number){
 let best=-1;for(let i=0;i<rows.length;i++){const v=read(rows[i]);if(v<=key&&(best<0||v>read(rows[best])))best=i}return best
}
