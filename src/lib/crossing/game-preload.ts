import {base} from '../base'
import {graphics,compactDevice} from '../graphics-profile'
import {lightScene} from './quality'
import {chapters,readVisit,slot,type Visit} from './chapters'
import {primeScene} from './scene-fetch'
import {pastClub} from './cinema-save'
import {voicePlan} from './dialogue-mix'
import {chapterDub} from './dub-cast'
import takes from './takes.json'
import {preloadFleet} from './rome-fleet'
import {afterPreloadFailure,visibleAgain} from './background.ts'

type Network=EventTarget&{saveData?:boolean;type?:string;effectiveType?:string;downlink?:number}
const connection=()=> (navigator as Navigator&{connection?:Network}).connection
function limited(){
 const net=connection()
 return navigator.onLine===false||net?.saveData||net?.type==='cellular'||
  /2g|3g/.test(net?.effectiveType??'')||(net?.downlink??10)<2
}

function resume():Visit{
 try{return readVisit(localStorage.getItem(slot))??{chapter:0}}catch{return {chapter:0}}
}

const terrain=['orbit/grey.glb','orbit/skiff.glb','orbit/Diffuse.webp','orbit/nor_gl.webp','orbit/Displacement.webp']
const flight=['godzilla.glb','liberty.glb','roar.wav','prison-song.mp3'].map(file=>'crossing/flight/'+file)

// Use the game's URLs, including its language fallback. The normal HTTP
// cache can serve these straight to Three and the mixer, without decoding
// a single image, mesh or audio buffer while the portfolio is on screen.
function plan(visit:Visit,playing:boolean,lang:string,lite:boolean){
 const {chapter:first,data}=visit
 const inside=first===3&&pastClub(data)
 const saved=data as {area?:unknown;count?:unknown;encore?:unknown}|undefined
 const area=saved?.area
 const cameo=['crossing/rome-horse.glb','crossing/rome-encore.mp3']
 const shopping=first===2&&area!=='street'&&area!=='vault'&&area!=='roof'
 const start=[first,first+1]
 const order=[...new Set([...start,...chapters.map((_,id)=>id)])]
  .filter(id=>id>=0&&id<chapters.length)
 const files=new Set<string>(),entry=new Set<string>()
 const add=(...paths:string[])=>paths.forEach(path=>files.add(path))
 const tracks=(...songs:(string|undefined)[])=>songs.filter(Boolean).map(name=>'crossing/'+name+'.mp3')
 const audio=(...songs:(string|undefined)[])=>add(...tracks(...songs))
 const club=['crossing/gianluca-dance.png','crossing/hard-core-techno-380591.mp3','crossing/club/ob-lod.glb']
 const biped=lite?'biped-lite':'biped'
 const garage=()=>{
  add('crossing/garage/keypad-panel.glb','crossing/garage/'+(lite?'elevator-lite':'elevator')+'.glb')
  audio('garage-redline')
  if(lite)return
  add('crossing/garage/factory.glb')
  audio('garage/hellcat')
  add('crossing/diablo/drift-night.opus')
 }
 // The store is the only place where the PIN can be entered. Keep the
 // cabin, score and hall ahead of later chapters, including on a fresh game.
 if(shopping){
  if(!playing)audio('store')
  garage()
 }else if(first===2){
  if(area==='roof')audio('escape')
  else audio('sotto-la-dodicesima-arcata')
  // A direct resume starts these two reads in the foreground. Only the
  // room needs a speculative handoff, and only before the first pickup.
  if(area==='vault'&&!playing&&saved?.encore!==true&&!saved?.count){
   add(...cameo)
   for(const file of cameo)entry.add(file)
  }
  add(...club)
 }
 for(const id of order){
  const active=playing&&id===first
  const voice=voicePlan(id,lang,Object.hasOwn(takes,lang))
  // Only bridge the saved chapter's opening assets across the mirror.
  // Subsequent tracks and chapters can stay in the normal browser cache.
  const opening=(...paths:string[])=>{
   add(...paths)
   if(id===first)for(const path of paths)entry.add(path)
  }
  if(!active)opening(...tracks(voice.bank,voice.duet,voice.martian))
  switch(id){
   case 0:opening(...tracks('sea'));audio('wave');break
   case 1:
    opening(...tracks('forest','night/whisper','night/visitor','night/arrival'))
    if(!active)for(const file of ['unwired','dermis','pores','grain'])
     opening('crossing/night/'+file+(lite?'-lite':'')+(file==='unwired'?'.glb':'.webp'))
    if(typeof DecompressionStream!=='undefined')opening('crossing/night/slender-web.glb.gz')
    audio('drive','chase','rupture')
    break
   case 2:
    if(first===2&&area==='roof')break
    if(!active&&(first!==2||shopping))opening(...tracks('store','garage/giudizio'))
    if(first!==2||shopping)garage()
    if(shopping)opening('crossing/garage/keypad-panel.glb')
    audio('rome','sotto-la-dodicesima-arcata','legion-reply','escape')
    if(first!==2||shopping||area==='street')add(...cameo)
    break
   case 3:
    if(inside){
     if(!active)opening('audio/cine-xvii/22.mp3','models/cinema-shotgun.glb')
     break
    }
    if(!active){
     opening(...club)
     if(first===3&&lite)opening('crossing/club/biped-lite.glb')
     else if(first===2||first===3)add('crossing/club/'+biped+'.glb','crossing/club/mf-doom.glb')
    }
    add('audio/cine-xvii/22.mp3','models/cinema-shotgun.glb');break
   case 4:
    // The active flight already requests its cast and soundtrack at high priority.
    if(active)break
    opening(...flight);break
   case 5:opening(...tracks('fold','white'));break
   case 6:
    // On direct entry the score starts only after scene assembly.
    opening('crossing/descent.mp3')
    audio('temple','nova')
    if(!active)opening('guest/take1.mp3','guest/take2.mp3',...terrain)
    break
   case 7:
    opening(...tracks('repair'))
    if(first===7)opening('bari/bari.json',...tracks('adriatic'))
    break
   case 8:opening(...tracks('adriatic','oldtown'),'bari/bari.json');break
   case 9:opening(...tracks('curtain',!voice.bank?chapterDub(9,'it')?.bank:undefined));break
  }
 }
 // Larger subsequent assets cannot delay the initial cue of another level.
 for(const id of order){
  if(id===2){
   garage()
   add('crossing/garage/bruno.glb')
   if(shopping)entry.add('crossing/garage/bruno.glb')
  }
  // The compact opening cast and music fit in 14 MiB. Let the two
  // foreground workers stream the larger guests when the floor is visible.
  if(id===3&&!inside&&!(first===3&&(playing||lite))){
   for(const name of [biped,'mf-doom','glitched-skull','doom-eternal-slayer'])add('crossing/club/'+name+'.glb')
   if(!lite)add('crossing/club/ob.glb')
  }
  if(id===6){
   const stage=(data as {stage?:number}|undefined)?.stage
   if(first===6&&(playing||stage===6||stage===7||stage===8))continue
   for(const path of ['orbit/booth106.glb','guest/shrk.glb','guest/dog.glb']){
    add(path)
    if(first===6)entry.add(path)
   }
  }
 }
 add('abyss/horror-trailer-576252.mp3','abyss/bullet.glb','abyss/reaper.glb','abyss/rifle.glb')
 return {order,files,entry}
}

function idle(signal:AbortSignal){
 return new Promise<void>(resolve=>{
  const native=typeof requestIdleCallback==='function'
  function ready(){
   signal.removeEventListener('abort',cancel)
   resolve()
  }
  function cancel(){
   if(native)globalThis.cancelIdleCallback?.(id)
   else clearTimeout(id)
   ready()
  }
  const id=native?requestIdleCallback(ready,{timeout:1300}):window.setTimeout(ready,80)
  signal.addEventListener('abort',cancel,{once:true})
 })
}

// Room and chapter entry share one job. A chapter jump reorders unstarted
// files only. In-flight downloads keep their place and no scenes are built.
function session(){
 const stop=new AbortController(),{signal}=stop,owners=new Set<AbortSignal>()
 let routes:number[]=[],assets:string[]=[],work:Promise<void>|undefined
 let entry=new Set<string>()
 function preload(file:string){
  return primeScene(base+file,signal,entry.has(file))
 }
 let resolveWork:()=>void
 type Queue='routes'|'assets'|'fleet'
 const running=new Set<Queue>()
 const visited=new Set<number|string>()
 const net=connection()
 function check(){if(limited())stop.abort()}
 function leaving(event:PageTransitionEvent){
  // The game can still own the queue after the room's pagehide handler.
  // A frozen back/forward entry can resume through visibleAgain instead.
  if(!event.persisted)stop.abort()
 }
 async function available(){
  while(!signal.aborted){
   if(document.hidden)await visibleAgain(signal)
   if(signal.aborted)return false
   await idle(signal)
   if(signal.aborted||limited())return false
   if(!document.hidden)return true
  }
  return false
 }
 async function process<T extends number|string>(next:()=>T|undefined,load:(key:T)=>Promise<unknown>){
  while(await available()){
   if(signal.aborted||limited())return
   if(document.hidden)continue
   const key=next()
   if(key===undefined)return
   if(visited.has(key))continue
   visited.add(key)
   try{await load(key)}catch{await afterPreloadFailure(signal)}
  }
 }
 function launch(queue:Queue,task:()=>Promise<unknown>){
  if(running.has(queue))return
  running.add(queue)
  const done=()=>{running.delete(queue);schedule()}
  // An unexpected scheduling error must not retry the same queue forever.
  void task().then(done,error=>{console.warn('Preload stopped',queue,error);stop.abort();done()})
 }
 // The first New York frame needs both rigs and both sounds. For a saved
 // flight only, give them the asset and car queues before speculative work.
 // A fast mirror entry may have taken ownership before the first idle slot.
 async function departure(){
  if(!await available()||signal.aborted||limited())return
  if(entry.has(flight[0])&&!document.hidden){
   for(const file of flight)visited.add(file)
   assets=assets.filter(file=>!visited.has(file))
   const afterFlight=new Set<()=>void>()
   const results=await Promise.allSettled(flight.map(file=>primeScene(base+file,signal,{afterFlight})))
   for(const startExpiry of afterFlight)startExpiry()
   afterFlight.clear()
   if(results.some(item=>item.status==='rejected'))await afterPreloadFailure(signal)
  }
  if(!signal.aborted&&!limited())launch('fleet',()=>preloadFleet(signal))
 }
 // A new visit can add work to either drained queue while the other one
 // or the fleet is still busy. Wake just that queue, preserving the job.
 function schedule(){
  if(!signal.aborted&&!limited()){
   if(routes.length)launch('routes',()=>process(()=>routes.shift(),i=>chapters[i].load()))
   if(assets.length)launch('assets',()=>process(()=>assets.shift(),preload))
  }
  if(running.size)return
  net?.removeEventListener?.('change',check)
  globalThis.window?.removeEventListener('pagehide',leaving)
  work=undefined
  for(const owner of owners)owner.removeEventListener('abort',release)
  owners.clear()
  resolveWork()
 }
 function release(this:AbortSignal){
  owners.delete(this)
  if(!owners.size)stop.abort()
 }
 function join(owner:AbortSignal,lang:string,visit?:Visit){
  const {order,files,entry:opening}=plan(visit??resume(),!!visit,lang,lightScene(graphics(),compactDevice()))
  entry=opening
  routes=order.filter(i=>i!==visit?.chapter&&!visited.has(i))
  assets=[...files].filter(path=>!visited.has(path))
  if(!work&&!routes.length&&!assets.length)return
  owners.add(owner);owner.addEventListener('abort',release,{once:true})
  if(!work){
   net?.addEventListener?.('change',check)
   globalThis.window?.addEventListener('pagehide',leaving)
   work=new Promise<void>(resolve=>{resolveWork=resolve})
   if(entry.has(flight[0]))launch('assets',departure)
   else launch('fleet',()=>preloadFleet(signal))
  }
  schedule()
  return work
 }
 return {join,signal}
}

let active:ReturnType<typeof session>|undefined
export async function warmGame(signal:AbortSignal,lang:string,visit?:Visit){
 if(signal.aborted||limited())return
 if(!active||active.signal.aborted)active=session()
 return active.join(signal,lang,visit)
}
