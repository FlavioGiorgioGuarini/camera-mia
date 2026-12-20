import {areaAt,floor,fragments,interior,shotMs,type Point} from './theatre-map.ts'
export const budgetMs=1_800_000
export const quickMs=300_000
// Extend the interaction affordance for a stalled search. Neither the clock
// nor the underlying map changes, and a fresh find resets the assistance.
export function searchAid(remaining:number,lastFind:number,unfound:number){
 const stalled=Math.min(1,Math.max(0,(lastFind-remaining-35_000)/55_000))
 const urgent=Math.min(1,Math.max(0,1-remaining/(unfound*18_000+12_000)))
 return Math.max(stalled,urgent)
}
export const phases=['arrival','prologue','ticket','foyer','seat','concert','stand','centre','alarm','incident','montage','search','resolve','won','lost','tour'] as const
export type Phase=typeof phases[number]
export const duration:Partial<Record<Phase,number>>={
 arrival:4200,prologue:5300,seat:2300,concert:15000,alarm:42000,incident:35500,montage:fragments.length*shotMs,resolve:12400
}
export function displayTime(ms:number){
 const s=Math.ceil(Math.max(0,ms)/1000)
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
}
export function frieze(graffiti:string[],ids:Set<number>){
 const chars=graffiti.map((s,i)=>ids.has(i+1)?s[0]:'·')
 if(ids.size===23)chars[18]='É'
 return [[0,3],[3,9],[9,11],[11,19],[19,23]].map(([a,b])=>chars.slice(a,b).join('')).join(' ')
}
export type Pose=Point&{yaw:number;pitch:number}
const start:Pose={x:0,y:0,z:34,yaw:0,pitch:0}
const centre:Pose={...start,z:1}
function validPose(p:Pose){
 return p&&[p.x,p.y,p.z,p.yaw,p.pitch].every(Number.isFinite)&&Math.abs(p.pitch)<=1.4&&
  Math.abs((floor(p.x,p.z,p.y)??Infinity)-p.y)<.04
}
function ids(raw:unknown,max:number):Set<number>{
 return new Set(Array.isArray(raw)?raw.filter(i=>Number.isInteger(i)&&i>=1&&i<=max):[])
}
export function performanceState(input:unknown,pace?:(phase:Phase,at:number)=>number){
 const data=input as Record<string,unknown>|null
 const valid=data?.v===1
 const tour=data?.tour===true
 let phase:Phase=tour?'tour':valid&&phases.includes(data.phase as Phase)?data.phase as Phase:'arrival'
 const found=ids(valid?data.found:null,23),seen=ids(valid?data.seen:null,23)
 const films=ids(valid?data.films:null,phases.length)
 let remaining=valid&&Number.isFinite(data.remaining)?Math.max(0,Math.min(budgetMs,Number(data.remaining))):budgetMs
 // The loss screen keeps the portal running but must never auto-advance.
 // Bound untrusted save input separately from the cinematic durations.
 const ageLimit=phase==='lost'?86_400_000:duration[phase]??0
 const age=valid&&Number.isFinite(data.age)?Math.max(0,Math.min(Number(data.age),ageLimit)):0
 if(phase==='search'||phase==='resolve'||phase==='won'){
  if(found.size===23)phase=phase==='won'?'won':'resolve'
  else if(!remaining)phase='lost'
  else phase='search'
 }
 const initial=phase==='foyer'?{...start,z:29.9}:phase==='search'||phase==='centre'||phase==='stand'?centre:start
 const timed=valid&&Number.isFinite(data.lastFind)
 const lastFind=timed?Math.max(remaining,Math.min(budgetMs,Number(data.lastFind))):remaining
 // Snapshots preserve Set insertion order. Do not infer a recent pickup
 // from an undated legacy inventory, or replay its sound on resume.
 let latest=timed?[...found].at(-1)??0:0
 const restored=valid?data.pose as Pose:undefined
 const inside=phase==='search'||phase==='foyer'||phase==='centre'
 const pose=restored&&validPose(restored)&&(!inside||interior(restored.x,restored.z))?restored:initial
 // The historical films set records exits, including skips. Never infer a
 // full performance from that set when migrating a previous checkpoint.
 const state={phase,age,remaining,lastFind,found,seen,films,pose:{...pose},warned:false,
  get inscription():number{
   // Search age restarts on reload. Its countdown is continuous, then
   // freezes on the last pickup as the closing shot takes over.
   if(this.phase==='search')return this.lastFind-this.remaining<4000?latest:0
   return this.phase==='resolve'&&this.age<4000?latest:0
  },
  concertComplete:valid&&data.concertComplete===true,
  hints:data?.hints!==false,auto:data?.auto===true,empty:data?.empty===true}
 let last:number|undefined
 function go(next:Phase){
  if(duration[state.phase])films.add(phases.indexOf(state.phase)+1)
  state.phase=next;state.age=0;state.warned=false
 }
 // Physics has its own clamped delta. Only time spent in the active search counts.
 function advance(now:number,skip=false,take=0,pressedAt=now){
  if(last===undefined){last=now;return}
  now=Math.max(last,now)
  const before=last,ms=now-before
  last=now
  // Only spoken shots can stretch to the duration of a localized take.
  // Search, concert and the timestamp of an interaction stay on real time.
  const voiced=state.phase==='alarm'||state.phase==='incident'||state.phase==='resolve'
  state.age+=ms/(voiced&&pace?pace(state.phase,state.age/1000):1)
  if(state.phase==='search'){
   const at=Math.min(now,Math.max(before,pressedAt))
   const accepted=!skip&&Number.isInteger(take)&&take>=1&&take<=23&&!found.has(take)&&at-before<state.remaining
   if(accepted){
    state.warned=false
    found.add(take);seen.add(take);latest=take
    state.lastFind=state.remaining-(at-before)
    if(found.size===23){
     state.remaining-=at-before;go('resolve')
     return take
    }
   }
   state.remaining=Math.max(0,state.remaining-ms)
   if(!state.remaining)go('lost')
   return accepted?take:0
  }
  const span=duration[state.phase]
  if(state.phase==='concert'&&span&&state.age>=span)state.concertComplete=true
  if(span&&(skip||state.age>=span))go(phases[phases.indexOf(state.phase)+1])
  return 0
 }
 function action(){
  switch(state.phase){
   case 'ticket':go('foyer');break
   case 'foyer':go('seat');break
   case 'stand':go('centre');break
   case 'centre':go('alarm');break
   case 'search':if(state.warned)go('lost');else state.warned=true;break
  }
 }
 function retry(){
  if(state.phase!=='lost')return
  state.remaining=state.lastFind=budgetMs;latest=0;found.clear();seen.clear();go('search')
 }
 function snapshot(pose:Pose){
  const elapsedMs=budgetMs-state.remaining
  return {v:1,phase:state.phase,age:state.age,remaining:state.remaining,tour:state.phase==='tour',
   lastFind:found.size&&!latest?undefined:state.lastFind,elapsedMs,fast:state.phase==='won'&&found.size===23&&elapsedMs<=quickMs,
   concertComplete:state.concertComplete,
   found:[...found],seen:[...seen],films:[...films],pose,area:areaAt(pose)+1,
   hints:state.hints,auto:state.auto,empty:state.empty}
 }
 return {state,advance,action,retry,snapshot,tour:()=>go('tour'),pause:()=>{last=undefined},resume:(now:number)=>{last=now}}
}
