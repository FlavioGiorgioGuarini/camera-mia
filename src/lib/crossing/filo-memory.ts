// All times in a saved take are integer milliseconds. No clock, location,
// identity or device data enters the performance.
export type Trace={notes:number[];delays:number[];tempo:number}
export type ReturnMemory=Trace & {ending:'solo'|'choir'}
export const traceKey='cm.filo.trace.1'
export function isTrace(x:unknown):x is Trace {
 const t=x as Trace
 const valid=(v:unknown,min:number,max:number)=>Number.isInteger(v)&&Number(v)>=min&&Number(v)<=max
 return !!t&&Array.isArray(t.notes)&&t.notes.length===4&&new Set(t.notes).size===4&&
  Array.isArray(t.delays)&&t.delays.length===4&&valid(t.tempo,60,100)&&
  [0,1,2,3].every(i=>valid(t.notes[i],0,3)&&valid(t.delays[i],280,900))
}
export function trace(x:unknown):Trace|undefined{
 if(isTrace(x))return {notes:[...x.notes],delays:[...x.delays],tempo:x.tempo}
}
export function signature(history:number[]=[]):Trace{
 // Direct visits play the score in D. Returning visitors get a permutation
 // from prior milestones and the distinctive pulse of their route.
 let seed=0
 for(const n of history.slice(0,128))if(Number.isInteger(n)&&n>=0&&n<=255)seed=(Math.imul(seed,31)+n+1)>>>0
 const notes=[0,1,2,3]
 let value=seed
 for(let i=3;i>0;i--){
  const j=i-(value%(i+1))
  ;[notes[i],notes[j]]=[notes[j],notes[i]]
  value=Math.floor(value/(i+1))
 }
 return {notes,delays:[560,490,420,350].map((n,i)=>n+Math.round(((seed>>>(i*6))&63)*2)),tempo:80+seed%9}
}
export function echo(input:Trace,stage:number,attempt:number){
 const note=input.notes[stage],lag=input.delays[stage]/1000
 const real=([1,0,0,1][stage]+input.tempo+attempt+Math.floor(input.notes[0]/2))%2
 return {note,real,before:1-lag,beat:1,after:1+lag,ask:1.55+lag}
}
export function phrases({notes:[a,b,c,d]}:Trace){
 return [[a,b,c],[d,c,b,a],[a,c,b,d,a]]
}
export function suite(x:Trace){return phrases(x).flat()}
export function restore16(raw:any,base:Trace){
 const saved=trace(raw?.trace)
 const stage=saved&&Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<4?raw.stage:0
 return {stage,trace:saved??base}
}
export function restore17(raw:any,base:Trace){
 const saved=trace(raw?.trace)
 const stage=saved&&Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<=3?raw.stage:0
 // No loaded checkpoint is a completed performance.
 return {stage,trace:saved??base}
}

export const memoryKey='cm.filo.memory.1'
let current:ReturnMemory|undefined
let flashed:Trace|undefined
export function isMemory(x:unknown):x is ReturnMemory{
 return isTrace(x)&&['solo','choir'].includes((x as ReturnMemory).ending)
}
function read(key:string){
 try{return JSON.parse(localStorage.getItem(key)??'null')}catch{return null}
}
function save(key:string,value:Trace){
 try{localStorage.setItem(key,JSON.stringify(value))}catch{/* Session only, e.g. private tabs. */}
}
export function readMemory():ReturnMemory|undefined{
 const x=current??read(memoryKey)
 if(isMemory(x))return {...trace(x)!,ending:x.ending}
}
export function publish(memory:ReturnMemory){
 if(!isMemory(memory))return
 current={...trace(memory)!,ending:memory.ending}
 save(memoryKey,current)
 if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('cm:filo',{detail:readMemory()}))
}
export function leaveTrace(t:Trace){
 flashed=trace(t)
 if(flashed)save(traceKey,flashed)
}
export function lastTrace(){return trace(flashed??read(traceKey))??signature()}
const decisions=['district','rail','choir'] as const
function valid(id:number,n:unknown):n is number{
 if(id===1)return n===-1||n===1
 return n===0||n===1||n===2
}
export function rememberChoice(chapter:number,data:unknown){
 const index=chapter-13,field=decisions[index]
 if(!field)return
 const value=(data as {trace?:Record<string,unknown>})?.trace?.[field]
 if(!valid(index,value))return
 try{localStorage.setItem('cm.filo.'+field,String(value))}catch{}
}
export function familiar(){
 const best=read('cm.trophies.2')?.best
 const keys=['beacon','radio','bones','rooms','flight','sheets','mach','theatre','ix.fragments','bells','bows','evade',
  'future.echo','future.press','future.voices','future.light','future.train','future.choir',
  'end.10','end.11','end.12','end.13','end.14','end.15']
 const history:number[]=[]
 for(const [i,key] of keys.entries()){
  const value=best?.[key]
  if(Number.isInteger(value)&&value>0&&value<=64)history.push(i,value)
 }
 decisions.forEach((field,i)=>{
  const value=read('cm.filo.'+field)
  if(valid(i,value))history.push(50+i,value+1)
 })
 return signature(history)
}
export function beatLength(t:Trace,index:number){
 return (60/t.tempo)*(.83+t.delays[index%4]/3000)
}
