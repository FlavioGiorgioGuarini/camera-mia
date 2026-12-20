// Numeric IDs are permanent shelf positions. Save files use immutable keys,
// so new chapters may append medals without changing a previous collection.
type Medal={
 id:number;key:string;chapter:number;rarity:number;target:number;secret:boolean;future:boolean;icon:number;designPercent:number
}
type State={
 current:number;target:number;unlocked:boolean;earnedAt:number|null;state:'future'|'locked'|'partial'|'earned'
}
type Save={
 version:2;format:'cm.trophies';best:Record<string,number>;pads:number[];earned:Record<string,number|null>
}
type Theatre={phase:string;found:Set<number>;seen:Set<number>;remaining:number}
type Observe=(s:Save)=>number
const slot='cm.trophies.2',legacy='cm.trophies.1'
const empty=():Save=>({version:2,format:'cm.trophies',best:{},pads:[],earned:{}})
let data=empty()
let synced=false
export const designRarity=[100,50,20,5,1,.1,.01,.001] as const // design only, never player statistics
export const catalog:Medal[]=[]
const meters:Observe[]=[]
const limits=new Map<string,number>()
const room='mac monitor push volt adam mic ring tape logo thm boot window bag bed chair lamp credits garland mirror cv'.split(' ')
const extras=['wires','aunt','letter','passport','exploded']
const catches=['cpu','ram','gpu','zero','one','pineapple']
const count=(n:number)=>Array.from({length:n},(_,i)=>i)
function define(key:string,chapter:number,rarity:number,target=1,secret=false,measure?:Observe){
 const id=catalog.length
 const future=chapter>17
 catalog.push({id,key,chapter,rarity,target,secret,future,icon:id,designPercent:designRarity[rarity]})
 if(!measure&&!future)limits.set(key,target)
 meters.push(measure??(s=>s.best[key]??0))
}
const from=(key:string):Observe=>s=>s.best[key]??0
const all=(keys:string[]):Observe=>s=>keys.filter(key=>s.best[key]).length
const touches=(indices:number[]):Observe=>s=>indices.filter(i=>s.pads.includes(i)).length

// 00–11. The original objects and their original 12-bit save.
define('sea',0,0)
define('beacon',0,1)
define('page',1,0,1,false,from('pages'))
define('radio',1,2,2)
define('washout',1,1)
define('checkout',2,1,3)
define('bones',2,2,12)
define('rooms',3,3,17)
define('orbit',4,3)
define('sheets',5,3,17)
define('mach',6,4,10)
define('theatre',8,3)
// 12–29. Arrival in a chapter is never proof of its completion.
count(18).forEach(n=>define('end.'+n,n,[0,1,2,2,3,2,3,2,3,4,3,3,3,4,4,4,5,5][n]))
// 30–59. Count distinct objects or catches, not repeated clicks.
room.forEach((key,i)=>define('room.'+key,-1,[0,0,0,1,1,0,1,1,1,1,1,0,1,1,0,0,2,1,0,0][i]))
catches.forEach((key,i)=>define('catch.'+key,-1,[0,1,1,2,2,3][i]))
define('catch.all',-1,3,6,false,all(catches.map(k=>'catch.'+k)))
define('room.all',-1,4,20,false,all(room.map(k=>'room.'+k)))
define('room.chain',-1,2,6,false,all(room.slice(0,6).map(k=>'room.'+k)))
define('room.code',-1,1,2,false,all(['room.thm','room.boot']))
// 60–71. Presses from the sequencer/playback must not be sent as user input.
define('pad.first',-1,0,1,false,s=>s.pads.length)
define('pad.octet',-1,1,8,false,s=>s.pads.length)
define('pad.all',-1,4,64,false,s=>s.pads.length)
define('pad.corners',-1,2,4,true,touches([0,7,56,63]))
define('pad.core',-1,2,4,true,touches([27,28,35,36]))
define('pad.cross',-1,3,16,true,touches(count(64).filter(i=>i%8===Math.floor(i/8)||i%8+Math.floor(i/8)===7)))
define('pad.ring',-1,5,28,true,touches(count(64).filter(i=>i<8||i>=56||i%8===0||i%8===7)))
extras.forEach((key,i)=>define('room.'+key,-1,[2,6,1,1,2][i],1,i<2))
// 72–83. Live transitions and distinct theatre IDs, never the number of frames.
define('ix.ticket',9,0)
define('ix.concert',9,1)
define('ix.alarm',9,1)
define('ix.shard',9,1,1,false,from('ix.fragments'))
define('ix.fragments',9,4,23)
define('ix.acrostic',9,6,1,true)
define('ix.explore',9,4,23)
define('ix.resolve',9,4)
define('ix.fast',9,5)
define('ix.royal',9,2)
define('ix.dome',9,2)
define('ix.pit',9,2)
// 84–95. Best result within one run; independent playthroughs never add up.
define('pages.half',1,1,4,false,from('pages'))
define('pages',1,2,8)
define('bones.half',2,1,6,false,from('bones'))
define('rooms.first',3,0,1,false,from('rooms'))
define('rooms.half',3,2,9,false,from('rooms'))
define('flight.first',4,1,1,false,from('flight'))
define('flight',4,2,3)
define('sheets.half',5,2,9,false,from('sheets'))
define('mach.one',6,0,1,false,from('mach'))
define('mach.five',6,2,5,false,from('mach'))
define('bari.full',8,4)
define('bari.last',8,6,1,true)
// 96–107. Keep the original internal keys for previously reserved impressions.
;['echo','press','voices','light','train','choir','copy','theme'].forEach((key,i)=>define('future.'+key,10+i,[3,3,3,4,4,4,5,5][i],1,i===6))
define('ending.solo',17,5,1,true)
define('ending.choir',17,5,1,true)
define('campaign',9,7,9,false,all(count(9).map(i=>'end.'+(i+1))))
define('ending.both',17,6,2,true,all(['ending.solo','ending.choir']))

// A later discovery cannot renumber earlier impressions.
define('above',1,3,1,true)
catalog[108].designPercent=3
define('caffeine',2,2)
catalog[109].designPercent=12
define('diablo',2,4,1,true)
catalog[110].designPercent=.5

// 111–119. Only live actions advance these records. Best counts are snapshots
// of one room visit or chapter attempt, never sums over multiple saves.
define('keys.scale',-1,2,8)
define('phone.reverse',-1,1)
define('window.open',-1,0)
define('fan.on',-1,1)
define('jade',0,3,3)
define('bells',2,3,3)
define('speed',2,2)
define('bows',3,4,3)
define('evade',7,3,4,true)

// 120–133. Secrets are triggered only by a successful in-game action.
// Appending preserves the indices of every imported collection.
const secrets:[string,number,number][]=[
 ['abyss.dive',-1,4],['abyss.hit',-1,3],['abyss.win',-1,5],['abyss.clean',-1,6],
 ['garage',2,3],['explode',2,2],['twingo',2,4],['gnlc',3,2],['escape',2,3],['skyfall',1,3],
 ['hourglass',1,3],['seventh',1,4],['maw',1,3],['encore',2,4]
]
for(const [key,chapter,rarity] of secrets)define(key,chapter,rarity,1,true)
const secretActions=new Set(secrets.map(([key])=>key))

// 134–143. A new run can be selected before it has ever been finished.
// Record each completed difficulty independently of chapters and unlocks.
const cycles=count(9).map(i=>'cycle.'+i)
cycles.forEach((key,i)=>define(key,9,[2,3,3,4,4,5,5,6,7][i]))
define('cycle.eternal',9,7,1,true)

// 144–146. One inset on the wall for each collection. The individual
// discoveries and victories are durable, mergeable evidence in a v2 export.
const opponents=Object.entries({forest:1,rome:1,cinema:17,usher:1,flight:1,theatre:8,fishing:1})
 .flatMap(([area,n])=>count(n).map(i=>area+':'+i))
const victories=opponents.map(id=>'ng.'+id)
const forms=victories.flatMap(key=>count(3).map(i=>key+':'+i))
const campaign=victories.filter(k=>!k.startsWith('ng.fishing:'))
for(const key of [...victories,...forms])limits.set(key,1)
define('boss.form',9,3,1,true,all(forms))
define('boss.win',9,5,1,true,all(victories))
define('boss.all',9,7,campaign.length,true,all(campaign))

// Keep the old slots addressable when importing a v2 collection. They do
// not appear on the wall or count toward the current campaign.
export const gallery=catalog.filter(m=>m.chapter<=9)

function current(m:Medal,s:Save){return Math.min(m.target,meters[m.id](s))}
function has(s:Save,key:string){return Object.hasOwn(s.earned,key)}
function qualify(s:Save,time:number|null){
 const fresh:number[]=[]
 for(const m of catalog){
  if(!m.future&&!has(s,m.key)&&current(m,s)===m.target){
   s.earned[m.key]=time
   fresh.push(m.id)
  }
 }
 return fresh
}
function integer(n:unknown,min:number,max:number):n is number{
 return typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
}
function record(v:unknown):v is Record<string,unknown>{
 return !!v&&typeof v==='object'&&!Array.isArray(v)
}
function parse(raw:string):Save|undefined{
 if(typeof raw!=='string'||raw.length>65536)return
 let v:unknown
 try{v=JSON.parse(raw)}catch{return}
 if(!record(v)||v.version!==2||v.format!=='cm.trophies'||!record(v.best)||!record(v.earned)||!Array.isArray(v.pads))return
 if(Object.keys(v).length!==5||v.pads.length>64||new Set(v.pads).size!==v.pads.length||v.pads.some(i=>!integer(i,0,63)))return
 const s=empty()
 for(const [k,n] of Object.entries(v.best)){
  const max=limits.get(k)
  if(!max||!integer(n,1,max))return
  s.best[k]=n
 }
 s.pads=v.pads
 // Accept a complete, internally consistent snapshot only. Neither award
 // totals nor trophies without the underlying actions are trusted.
 qualify(s,null)
 // A pre-finale v2 save with I–IX complete could still be missing the
 // campaign medal. Recover it without fabricating a time or replaying FX.
 if(has(s,'campaign')&&!Object.hasOwn(v.earned,'campaign')&&count(8).some(i=>!s.best['end.'+(i+10)]))
  v.earned.campaign=null
 if(Object.keys(v.earned).length!==Object.keys(s.earned).length)return
 for(const [key,stamp] of Object.entries(v.earned)){
  if(!has(s,key)||!(stamp===null||integer(stamp,1,Date.now()+86400000)))return
  s.earned[key]=stamp
 }
 if((s.best['ix.fast']||s.best['ix.resolve']||s.best['ix.acrostic']||s.best['end.9'])&&s.best['ix.fragments']!==23)return
 if((s.best['end.9']||s.best['ix.fast'])&&!s.best['ix.resolve'])return
 if((s.best['ending.solo']||s.best['ending.choir'])&&!s.best['end.17'])return
 if(s.best['end.17']&&!s.best['ending.solo']&&!s.best['ending.choir'])return
 for(let chapter=10;chapter<=17;chapter++){
  if(s.best['end.'+chapter]!==s.best[catalog[96+chapter-10].key])return
 }
 if(s.best['cycle.eternal']&&!s.best['cycle.8'])return
 for(const key of victories){
  if((s.best[key]&&!s.best[key+':2'])||(s.best[key+':2']&&!s.best[key+':1'])||(s.best[key+':1']&&!s.best[key+':0']))return
 }
 if(s.best.diablo&&!s.best.caffeine)return
 if((s.best['bari.full']||s.best['bari.last'])&&!s.best.theatre)return
 return s
}

function merge(a:Save,b:Save){
 for(const [k,n] of Object.entries(b.best))a.best[k]=Math.max(a.best[k]??0,n)
 for(const i of b.pads)if(!a.pads.includes(i))a.pads.push(i)
 for(const [k,t] of Object.entries(b.earned)){
  const previous=a.earned[k]
  if(!has(a,k)||(t!==null&&(previous===null||t<previous)))a.earned[k]=t
 }
 // A merged collection can satisfy a distinct-object set for the first time.
 qualify(a,Date.now())
}
const first=['sea','beacon','pages','radio','washout','checkout','bones','rooms','orbit','sheets','mach','theatre']
function write(){
 try{window.localStorage.setItem(slot,JSON.stringify(data));return true}catch{return false}
}
function sync(refresh=false){
 if((synced&&!refresh)||typeof window==='undefined')return
 synced=true
 try{
  const current=window.localStorage.getItem(slot)
  const saved=current===null?undefined:parse(current)
  if(saved)merge(data,saved)
  else{
   const old=window.localStorage.getItem(legacy)
   if(old&&/^\d{1,4}$/.test(old)&&Number(old)<4096){
    const imported=empty()
    first.forEach((k,i)=>{if(Number(old)&(1<<i))imported.best[k]=catalog[i].target})
    qualify(imported,null)
    merge(data,imported)
    if(current===null)write()
   }
  }
 }catch{/* Memory-only progress still works in private tabs. */}
}
if(typeof window!=='undefined')window.addEventListener('storage',e=>{
 if(e.key!==slot||!e.newValue)return
 const incoming=parse(e.newValue)
 if(!incoming)return
 sync()
 const before=JSON.stringify(data)
 merge(data,incoming)
 // Concurrent tabs may each have saved only their own unlocks. Persist the
 // union only if it adds something to the latest valid snapshot. Merging
 // into disk first avoids writeback loops from different key or pad order.
 try{
  const raw=window.localStorage.getItem(slot)
  const disk=raw===e.newValue?incoming:raw===null?undefined:parse(raw)
  if(disk){
   if(disk!==incoming)merge(data,disk)
   const saved=JSON.stringify(disk)
   merge(disk,data)
   if(saved!==JSON.stringify(disk))write()
  }
 }catch{/* Keep the in-memory union when storage is disabled. */}
 if(before!==JSON.stringify(data))window.dispatchEvent(new Event('cm:trophies'))
})

export function progress():boolean[]{
 sync()
 return catalog.map(m=>has(data,m.key))
}
export function states():State[]{
 sync()
 return catalog.map(m=>{
  const unlocked=has(data,m.key),n=current(m,data)
  return {current:n,target:m.target,earnedAt:data.earned[m.key]??null,unlocked,
   state:m.future?'future':unlocked?'earned':n?'partial':'locked'}
 })
}
export function exportProgress():string{
 sync()
 return JSON.stringify(data)
}
export function importProgress(raw:string):boolean{
 if(typeof window==='undefined')return false
 const imported=parse(raw)
 if(!imported)return false
 sync(true)
 merge(data,imported)
 write()
 window.dispatchEvent(new Event('cm:trophies'))
 return true
}

function recordRun(best:Record<string,number>,pad?:number){
 if(typeof window==='undefined')return false
 const entries=Object.entries(best)
 if(entries.some(([key,n])=>!limits.has(key)||!integer(n,0,limits.get(key)!)))return false
 if((pad===undefined||data.pads.includes(pad))&&entries.every(([key,n])=>n<=(data.best[key]??0)))return false
 // A different tab can have saved before its storage event reached us.
 // Re-read only on a potential write, never for repeated per-frame values.
 sync(true)
 const discoveries=entries.filter(([key])=>key.startsWith('ng.')&&!data.best[key])
 let changed=false
 if(pad!==undefined&&!data.pads.includes(pad)){data.pads.push(pad);changed=true}
 for(const [key,n] of entries)if(n>(data.best[key]??0)){data.best[key]=n;changed=true}
 if(!changed)return false
 const fresh=qualify(data,Date.now())
 write()
 for(const detail of fresh)window.dispatchEvent(new CustomEvent('cm:trophy',{detail}))
 window.dispatchEvent(new Event('cm:trophies'))
 // A single new entry gets feedback even when its collection is already
 // open. Never replay a backlog or duplicate the first / final fanfare.
 if(!fresh.length&&discoveries.length===1)
  window.dispatchEvent(new CustomEvent('cm:boss',{detail:discoveries[0][0].slice(3)}))
 return fresh.length>0||discoveries.length>0
}

// Existing calls remain valid. New criteria have named hooks only.
export function unlock(id:number):boolean{
 if(!integer(id,0,11))return false
 return recordRun({[first[id]]:catalog[id].target})
}
export function award(event:string,value?:number|string):boolean{
 if(secretActions.has(event))return value===undefined&&recordRun({[event]:1})
 switch(event){
  // Milestones, never click counters. Only the live third coffee in
  // chapter II emits 'diablo'. It also implies the first on a resumed run.
  case 'caffeine':return value===undefined&&recordRun({caffeine:1})
  case 'diablo':return value===undefined&&recordRun({caffeine:1,diablo:1})
  case 'phone.reverse':case 'window.open':case 'fan.on':
   return value===undefined&&recordRun({[event]:1})
  case 'speed':return typeof value==='number'&&Number.isFinite(value)&&value>=240&&recordRun({speed:1})
  case 'above':return value===undefined&&recordRun({above:1})
  case 'chapter':return integer(value,0,8)&&recordRun({['end.'+value]:1})
  case 'object':return typeof value==='string'&&(room.includes(value)||extras.includes(value))&&recordRun({['room.'+value]:1})
  case 'catch':return integer(value,0,5)&&recordRun({['catch.'+catches[value]]:1})
  case 'pad':return integer(value,0,63)&&recordRun({},value)
  case 'arrival':return typeof value==='number'&&value>0&&value<=1200&&recordRun({
   theatre:1,'bari.full':Number(value===1200),'bari.last':Number(value<=120)
  })
  case 'keys.scale':case 'jade':case 'bells':case 'bows':case 'evade':
  case 'pages':case 'radio':case 'checkout':case 'bones':case 'rooms':
  case 'flight':case 'sheets':case 'mach':
   return typeof value==='number'&&recordRun({[event]:value})
  default:return false
 }
}

// The caller must have verified a complete campaign. Zero is NG, eight
// is NG+8. A later hidden ending can add its own medal without replaying FX.
export function awardCycle(cycle:number,hiddenEnding=false):boolean{
 if(!integer(cycle,0,Number.MAX_SAFE_INTEGER)||typeof hiddenEnding!=='boolean')return false
 const best:Record<string,number>={[cycles[Math.min(8,cycle)]]:1}
 if(hiddenEnding&&cycle>=8)best['cycle.eternal']=1
 return recordRun(best)
}

// Called only after the NG+ journey has confirmed a new form or a final
// defeat. Never infer a defeat from a sighting, a checkpoint or a replay.
export function syncBossAwards(snapshot:{forms:readonly string[];defeated:readonly string[]}){
 if(!Array.isArray(snapshot?.forms)||!Array.isArray(snapshot.defeated))return false
 const proof:Record<string,number>={}
 const shown=new Set(snapshot.forms),won=new Set(snapshot.defeated)
 for(const id of opponents){
  for(let i=0;i<3;i++){
   if(!shown.has(id+':'+i))break
   proof['ng.'+id+':'+i]=1
   if(i===2&&won.has(id))proof['ng.'+id]=1
  }
 }
 return recordRun(proof)
}
export function bossLedger(){
 sync()
 return opponents.map((id,i)=>({
  id,forms:count(3).map(j=>!!data.best[victories[i]+':'+j]),
  defeated:!!data.best[victories[i]],campaign:campaign.includes(victories[i])
 }))
}

// Call on actual transitions, newly seen areas and accepted fragment pickups.
// A loaded checkpoint, a skipped concert or a tour is not a live action.
export function theatreAward(s:Theatre,concertPlayed=false,acrostic=''):boolean{
 if(!s||!(s.found instanceof Set)||!(s.seen instanceof Set))return false
 const {phase,remaining,seen,found}=s
 for(const ids of [seen,found]){
  if(ids.size>23)return false
  for(const id of ids)if(!integer(id,1,23))return false
 }
 if(!Number.isFinite(remaining)||remaining<=0||remaining>1800000)return false
 if(phase==='foyer')return recordRun({'ix.ticket':1})
 if(phase==='stand'&&concertPlayed===true)return recordRun({'ix.concert':1})
 if(phase==='alarm')return recordRun({'ix.alarm':1})
 if(phase!=='search'&&phase!=='resolve'&&phase!=='won')return false
 const finished=phase==='resolve'||phase==='won'
 if(finished&&found.size!==23)return false
 const result:Record<string,number>={
  'ix.fragments':found.size,'ix.explore':seen.size,'ix.royal':Number(found.has(14)),
  'ix.dome':Number(found.has(19)),'ix.pit':Number(found.has(20))
 }
 if(finished){
  result['ix.resolve']=1
  if(remaining>=1500000&&remaining<1800000)result['ix.fast']=1
  if(phase==='won')result['end.9']=1
  if(typeof acrostic==='string'&&acrostic.normalize('NFD').replace(/[\s\u0301]/g,'').toUpperCase()==='ORAFLAVIOHAVENTITREANNI')result['ix.acrostic']=1
 }
 return recordRun(result)
}
