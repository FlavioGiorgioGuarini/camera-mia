// State machines are deterministic and independent of WebGL and audio.
export const clamp=(n:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
export const smooth=(t:number)=>clamp(t)**2*(3-2*clamp(t))
export const districts=[0,1,2]
export const shade=[0,2,1,0]
export const needs=[0,1,2,0]
export const active=(round:number)=>districts.filter(i=>i!==shade[round])
export const light=(choices:number[])=>districts.map(i=>
  choices.reduce((n,k,j)=>n+Number(k===i)+Number(needs[j]===i),0))
// A committed move may never leave a district permanently short of light.
export function feasible(choices:number[]):boolean{
  if(choices.length===needs.length)return Math.min(...light(choices))>=2
  return districts.some(k=>k!==needs[choices.length]&&feasible([...choices,k]))
}
export function lightOptions(choices:number[]):number[]{
  if(choices.length>=needs.length)return []
  return districts.filter(i=>i!==needs[choices.length]&&feasible([...choices,i]))
}
export function routed(choices:number[],aim:number[]){
  const lit=active(choices.length).map(i=>aim[i])
  return lit.includes(needs[choices.length])?lightOptions(choices).find(i=>lit.includes(i)):undefined
}
export function choirOptions(history:number[]){
  return districts.filter(i=>history.filter(h=>h===i).length<2)
}
export function history(raw:unknown,options:(p:number[])=>number[]){
  const out:number[]=[]
  if(Array.isArray(raw))for(const item of raw){
    if(!options(out).includes(item))break
    out.push(item)
  }
  return out
}
export function priority(history:number[]){
  const levels=light(history),max=Math.max(...levels)
  return [...history].reverse().find(i=>levels[i]===max)??levels.indexOf(max)
}

export type Point=[number,number]
export const rate=12,limit=rate*10
export const platform=(x:number,z:number)=>Math.abs(x)<=3.9&&z>=-9&&z<=5
export const padX=2.35,padZ=-4.5,originZ=3.45
export const onPad=(x:number,z:number)=>Math.hypot(Math.abs(x)-padX,z-padZ)<1.02?Math.sign(x):0
export function track(raw:unknown):Point[]{
  if(!Array.isArray(raw)||raw.length<2||raw.length>limit+1)return []
  const out:Point[]=[]
  let x=0,z=originZ
  for(const p of raw){
    if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!platform(p[0],p[1]))return []
    if(Math.hypot(p[0]-x,p[1]-z)>(out.length?.7:.02))return []
    out.push([x=p[0],z=p[1]])
  }
  return onPad(x,z)?out:[]
}
export function at(line:Point[],t:number):Point{
  const i=clamp(t*rate,0,line.length-1)
  const [x,z]=line[Math.floor(i)],[u,v]=line[Math.ceil(i)]
  return [x+(u-x)*(i%1),z+(v-z)*(i%1)]
}
// In non-audio mode the same envelope and window drive the rings and meter.
export const holds=[2.6,3.15,2.1,3.4,2.55,3.2]
export function gesture(turn:number,age:number,misses:number,accessible:boolean){
  const before=holds[turn]??3, window=(accessible?2.45:1.28)+Math.min(misses,4)*.36
  const p=clamp(age/before),release=age>=before
  return {p,release,late:age>before+window,fade:clamp((age-before)/window)}
}
