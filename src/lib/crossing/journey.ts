import type {Visit} from './chapters'

export const journal='cm.recurrence.1'
export const titles=['The Awakening','The Echo','The Distortion','The Fracture','The Descent','The Paradox','The Collapse','The Oblivion','The Singularity']
export const cycleLabel=(n:number)=>(n?'NG+'+n:'NG')+' · '+titles[Math.min(8,n)]
const scales=[
 [1,1,1],[1.35,1.20,1.5],[1.55,1.35,1.8],[1.8,1.5,2.1],
 [2.05,1.65,2.4],[2.30,1.8,2.7],[2.55,1.95,3],[2.8,2.1,3.3]
]
export function balance(n=0){
 const rank=Math.min(7,Math.max(0,Math.trunc(n)))
 const [hp,damage,reward]=scales[rank]
 return {rank,hp,damage,reward,extra:rank?3:0}
}
// Only actual encounters count. Steering, ordinary pursuers, and timed
// hazards in chapters 5–8 never acquire combat HP or an invented win.
export const bosses:Record<number,string[]>={
 1:['forest:0'],2:['rome:0'],3:[...Array.from({length:17},(_,i)=>'cinema:'+i),'usher:0'],
 4:['flight:0'],9:Array.from({length:8},(_,i)=>'theatre:'+i)
}
type Ending='meridian'|'singularity'|'eternal'
type Profile={completed:number;seconds:number;endings:Ending[];forms:string[];defeated:string[];choices:string[];wins:number;record:number}
type Character={relics:string[];resonance:number}
type Run={id:string;cycle:number;next:number;data?:unknown;seconds:number;victories:string[];forms:string[];choices:string[];before:number[];earned:number[];ending?:Ending;reward?:number}
type State={version:1;revision:number;profile:Profile;character:Character;run?:Run}
const empty=():State=>({version:1,revision:0,profile:{completed:0,seconds:0,endings:[],forms:[],defeated:[],choices:[],wins:0,record:-1},character:{relics:[],resonance:0}})
const natural=(x:number)=>Number.isSafeInteger(x)&&x>=0
const strings=(a:unknown)=>Array.isArray(a)&&a.every(s=>typeof s==='string')
const add=<T>(a:T[],v:T)=>{if(!a.includes(v))a.push(v)}
// Damage detection for torn/corrupt local records, not an authenticity claim.
function pack(state:State){
 const body=JSON.stringify(state)
 let h=2166136261
 for(let i=0;i<body.length;i++)h=Math.imul(h^body.charCodeAt(i),16777619)
 return h.toString(36)+'|'+body
}
function parse(raw:string|null):State|undefined{
 if(!raw)return
 try{
  const s:State=JSON.parse(raw.slice(raw.indexOf('|')+1))
  const {run:r,profile:p,character:c}=s
  if(s.version!==1||!natural(s.revision)||!natural(p.completed)||!Number.isFinite(p.seconds)||!natural(c.resonance)||
   ![p.forms,p.defeated,p.endings,p.choices,c.relics].every(strings)||pack(s)!==raw)return
  if(r&&(!r.id||!natural(r.cycle)||!natural(r.next)||r.next>10||!!r.ending!==(r.next===10)||
   ![r.forms,r.victories,r.choices].every(strings)||!Array.isArray(r.before)||!Array.isArray(r.earned)))return
  return s
 }catch{return}
}
function load(){
 const a=localStorage.getItem(journal),b=localStorage.getItem(journal+'.backup')
 const state=parse(a)??parse(b)
 if(!state&&(a||b))throw Error('Unreadable campaign journal')
 return state??empty()
}
export function archive(){try{return load()}catch{return empty()}}
export function chronicle(){
 const {forms,defeated}=archive().profile
 return {forms,defeated}
}
// A single setItem commits profile, character and journey together. Never
// advance on a partial save, overwrite the good backup with a corrupt copy,
// or accept completion callbacks from a previous journey.
function transaction<T>(change:(s:State)=>T|undefined){
 try{
  const s=load(),prev=pack(s)
  const result=change(s)
  if(result===undefined)return
  s.revision++
  localStorage.setItem(journal+'.backup',prev)
  localStorage.setItem(journal,pack(s))
  return result
 }catch(e){console.warn('CAMERA MIA · journal',e);return}
}
export function resumeJourney():Visit|undefined{
 const r=archive().run
 if(r&&!r.ending)return {chapter:r.next,cycle:r.cycle,journey:r.id,data:r.data}
}
// The balcony is accessible between any two chapters. Its checkpoint is
// the contiguous discoveries of THIS run, never the permanent bestiary.
export function resumeDive(){
 const r=archive().run
 if(!r||r.ending)return {visit:undefined,form:0}
 const visit:Visit={chapter:r.next,cycle:r.cycle,journey:r.id}
 let form=0
 if(r.cycle&&!r.victories.includes('fishing:0')){
  while(form<3&&r.forms.includes('fishing:0:'+form))form++
 }
 return {visit,form}
}
export function beginJourney(next:boolean,earned:number[],expected?:string){
 return transaction<Visit>(s=>{
  const last=s.run
  if(next&&(!last?.ending||expected!==last.id||last.next!==10))return
  if(!next&&last?.cycle&&last.cycle>0&&!last.ending)return
  if(!next&&last&&last.id!==expected)return
  const cycle=next?last!.cycle+1:0
  if(!natural(cycle))return
  const id=Date.now().toString(36)+'-'+(s.revision+1)
  s.run={id,cycle,next:0,seconds:0,victories:[],forms:[],choices:[],before:earned,earned:[]}
  return {chapter:0,cycle,journey:id}
 })
}
function active(s:State,v:Visit){
 const r=s.run
 return !v.preview&&r&&r.id===v.journey&&!r.ending&&r.next===v.chapter&&r.cycle===(v.cycle??0)?r:undefined
}
function time(s:State,r:Run,seconds:number){
 if(seconds>0&&Number.isFinite(seconds)){s.profile.seconds+=seconds;r.seconds+=seconds}
}
export function park(v:Visit,seconds:number){
 return transaction(s=>{
  const r=active(s,v)
  if(!r)return
  r.data=v.data;time(s,r,seconds)
  return true
 })
}
export function remember(v:Visit,decision:string){
 return transaction(s=>{
  const r=active(s,v)
  if(!r||r.choices.includes(decision))return
  add(r.choices,decision);add(s.profile.choices,decision)
  return true
 })
}
export function encounterEvent(v:Visit,key:string,extra?:number){
 return transaction(s=>{
  const r=active(s,v)
  if(!r||key!=='fishing:0'&&!bosses[v.chapter]?.includes(key))return
  if(extra!==undefined){
   const id=key+':'+extra
   if(!r.cycle||!natural(extra)||extra>=3||r.forms.includes(id)||extra&&!r.forms.includes(key+':'+(extra-1)))return
   add(r.forms,id);add(s.profile.forms,id)
  }else{
   if(r.victories.includes(key)||r.cycle&&!r.forms.includes(key+':2'))return
   add(r.victories,key);s.profile.wins++
   if(r.cycle)add(s.profile.defeated,key)
  }
  return true
 })
}
export function advance(v:Visit,seconds:number,earned:number[],beacon?:string){
 return transaction(s=>{
  const r=active(s,v)
  if(!r)return
  if(bosses[v.chapter]?.some(b=>!r.victories.includes(b)))return
  const last=v.chapter===9
  if(last){
   const end=v.data as {phase?:string;wardens?:number}
   if(end?.phase!=='won'||end.wardens!==8||!r.victories.includes('theatre:7'))return
  }
  time(s,r,seconds)
  if(!v.chapter&&beacon){add(r.choices,beacon);add(s.profile.choices,beacon)}
  r.next++;r.data=!v.chapter&&beacon?{beacon}:undefined
  if(last){
   const p=s.profile
   const secret=r.cycle>=8&&p.endings.includes('meridian')&&p.choices.includes('amber')&&p.choices.includes('jade')&&
    p.defeated.includes('fishing:0')&&r.victories.includes('usher:0')&&r.choices.includes('mirror')
   r.ending=secret?'eternal':r.cycle>=8?'singularity':'meridian'
   add(p.endings,r.ending);p.completed++;p.record=Math.max(p.record,r.cycle)
   r.earned=earned.filter(i=>!r.before.includes(i))
   r.reward=Math.round(100*balance(r.cycle).reward)
   s.character.resonance+=r.reward
   add(s.character.relics,'orbit-'+Math.min(8,r.cycle))
  }
  return r
 })
}
