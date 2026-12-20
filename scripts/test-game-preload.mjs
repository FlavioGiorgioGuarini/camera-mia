import {registerHooks} from 'node:module'
import {getEventListeners} from 'node:events'
import {resolveObjectURL} from 'node:buffer'
import {statSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chapters} from '../src/lib/crossing/chapters.ts'
import {primeScene,sceneFetch,sceneAsset} from '../src/lib/crossing/scene-fetch.ts'
import {readSceneGLB} from '../src/lib/crossing/scene-glb.ts'
import {gzipSync} from 'node:zlib'
const root='/camera-mia/'
const net=Object.assign(new EventTarget(),{saveData:false,effectiveType:'4g'})
const hooks=registerHooks({resolve(name,ctx,next){
 if(name==='./rome-fleet')return next('data:text/javascript,export async function preloadFleet(){await globalThis.parked}',ctx)
 if(name==='./takes.json')return next('data:text/javascript;base64,'+Buffer.from('export default '+readFileSync('src/lib/crossing/takes.json')).toString('base64'),ctx)
 return next(name.startsWith('.')&&!name.includes('.ts')?name+'.ts':name,ctx)
}})
Object.defineProperty(navigator,'connection',{value:net})
globalThis.matchMedia=()=>({matches:false})
globalThis.innerWidth=1000
globalThis.document={hidden:false}
globalThis.requestIdleCallback=fn=>setImmediate(fn)
for(const route of chapters)route.load=async()=>{}
let serial=0
async function capture(saved,active,lang='it'){
 const {warmGame}=await import('../src/lib/crossing/game-preload.ts?case='+saved+'-'+active+'-'+lang+'-'+(++serial))
 const urls=[]
 globalThis.localStorage={getItem:k=>k==='cm.crossing.1'?JSON.stringify(typeof saved==='number'?{chapter:saved}:saved):null}
 globalThis.fetch=async(url,init)=>{
  assert(url.startsWith(root))
  assert.equal(init.priority,'low')
  urls.push(url.slice(root.length))
  return new Response('body')
 }
 await warmGame(new AbortController().signal,lang,active===undefined?undefined:typeof active==='number'?{chapter:active}:active)
 return urls
}
const bytes=urls=>urls.reduce((n,u)=>n+statSync('public/'+u).size,0)
const ny=await capture(4)
const room=await capture(2)
const playing=await capture(2,2)
const flight='crossing/flight/'
const garage='crossing/garage/'
const audio='crossing/garage-redline.mp3'
const queue=[garage+'keypad-panel.glb',garage+'elevator.glb',audio,garage+'factory.glb']
assert.deepEqual(playing.slice(0,4),queue)
globalThis.innerWidth=440
const phone=await capture(2,2)
const floor=await capture(3,undefined,'ja')
const clubOnly=url=>/^crossing\/(club\/|hard-core-techno-|gianluca-dance)/.test(url)
const foyer={chapter:3,data:{cinema:1,z:.1,seen:[]}}
const hall=await capture(foyer)
assert(!hall.some(clubOnly)&&hall.includes('audio/cine-xvii/22.mp3'))
assert(floor.includes('crossing/club/biped-lite.glb'))
assert(!floor.includes('crossing/club/biped.glb'))
assert(bytes(floor.slice(0,5))<=14*1024*1024,'compact opening cast must fit the handoff budget')
globalThis.innerWidth=1000
const complete=await capture(3)
assert(complete.includes('crossing/club/biped.glb'))
const reel={chapter:3,data:{cinema:1,z:-23,reel:{room:4,seconds:12}}}
assert(!(await capture(reel)).some(clubOnly))
assert(!(await capture(foyer,foyer)).includes('audio/cine-xvii/22.mp3'))
for(const z of [-91,3,null,'0']){
 assert((await capture({chapter:3,data:{cinema:1,z}})).includes('crossing/club/biped.glb'))
}
console.log('PASS · valid foyer and reel saves skip club bytes',bytes(floor.filter(clubOnly)),bytes(complete.filter(clubOnly)))
assert.deepEqual(phone.slice(0,3),[queue[0],garage+'elevator-lite.glb',audio])
assert(!phone.some(u=>/factory|hellcat|\/elevator\.glb/.test(u)))
assert.deepEqual(room.slice(0,5),['crossing/store.mp3',...queue])
assert(bytes(playing.slice(0,3))<5*1024*1024)
assert(room.includes(garage+'giudizio.mp3'))
assert(!playing.some(u=>u.includes('giudizio')||u.includes('cast-2-it')))
assert.deepEqual(ny.filter(u=>u.startsWith(flight)).sort(),['godzilla.glb','liberty.glb','prison-song.mp3','roar.wav'].map(k=>flight+k))
assert(!(await capture(4,4)).some(u=>u.startsWith(flight)))
const flightFiles=ny.filter(u=>u.startsWith(flight))
assert(bytes(flightFiles)<=18*1024*1024,'both rigs and both sounds must fit the shared flight budget')
assert.deepEqual(ny.slice(0,4),flightFiles)
assert(!(await capture(3,3)).some(u=>u.startsWith('crossing/club/')))
const directMars=await capture(6,6)
assert(!directMars.some(u=>u.startsWith('guest/')||u.startsWith('orbit/')))
assert.equal(directMars[0],'crossing/descent.mp3')
const descent=await capture(6)
assert(descent.includes('orbit/Diffuse.webp'))
for(const file of ['orbit/booth106.glb','guest/dog.glb','guest/shrk.glb']){
 assert.equal(descent.filter(u=>u===file).length,1)
}
const course=await capture({chapter:6,data:{stage:7}})
assert(!course.some(u=>/booth106|guest\/.+\.glb/.test(u)),'late Mars save should skip the concert models')
const entrance={chapter:2,data:{area:'vault',count:0}}
const cameo=['crossing/rome-horse.glb','crossing/rome-encore.mp3']
const vault=await capture(entrance)
const terrace=await capture({chapter:2,data:{area:'roof'}})
assert.equal(terrace[0],'crossing/escape.mp3')
assert(terrace.includes('crossing/hard-core-techno-380591.mp3'))
assert(!terrace.some(url=>/\/(rome|sotto-la-dodicesima-arcata|legion-reply)\.mp3$/.test(url)))
assert.deepEqual(vault.slice(1,3),cameo)
assert(!vault.includes('crossing/store.mp3'))
for(const files of [await capture(2,entrance),await capture({chapter:2,data:{area:'vault',count:1}}),
 await capture({chapter:2,data:{area:'vault',encore:true}}),terrace]){
 assert(!files.some(url=>cameo.includes(url)),'only warm an unseen entrance from the room')
}
for(const files of [ny,room,playing,vault]){
 assert.equal(new Set(files).size,files.length)
 for(const file of files)assert(statSync('public/'+file).size>0,file)
}
net.saveData=true
assert.deepEqual(await capture(1),[])
net.saveData=false
net.type='cellular'
assert.deepEqual(await capture(2),[])
net.type='wifi'
// Simulate a very long car download. The media and module queues both drain
// while the active flight supplies its own cast. Switching back to a different
// chapter must wake both queues without waiting for the last vehicle.
{
 const {warmGame}=await import('../src/lib/crossing/game-preload.ts?case=late')
 const loaded=[],files=[]
 let finish
 globalThis.parked=new Promise(done=>{finish=done})
 for(const [id,chapter] of chapters.entries())chapter.load=async()=>{loaded.push(id)}
 globalThis.fetch=async url=>{files.push(url.slice(root.length));return new Response('body')}
 const a=new AbortController(),b=new AbortController()
 const job=warmGame(a.signal,'it',{chapter:4})
 const turn=()=>new Promise(done=>setImmediate(done))
 for(let i=0;i<180;i++)await turn()
 assert.equal(loaded.length,chapters.length-1)
 assert(files.length>30&&!files.includes(flight+'liberty.glb'))
 const same=warmGame(a.signal,'it',{chapter:0})
 for(let i=0;i<60;i++)await turn()
 assert(loaded.includes(4),'the current owner should also wake a drained queue')
 const extra=warmGame(b.signal,'en',{chapter:0})
 a.abort()
 for(let i=0;i<60;i++)await turn()
 assert(loaded.includes(4),'late chapter was stranded while the fleet was pending')
 assert(files.includes(flight+'liberty.glb'),'late cast was stranded while the fleet was pending')
 assert.equal(new Set(loaded).size,loaded.length)
 assert.equal(new Set(files).size,files.length)
 finish();await Promise.all([job,same,extra])
 delete globalThis.parked
}
{
 const {warmGame}=await import('../src/lib/crossing/game-preload.ts?case=background')
 globalThis.document=Object.assign(new EventTarget(),{hidden:true})
 let requests=0,idles=0
 const idle=globalThis.requestIdleCallback
 globalThis.requestIdleCallback=()=>++idles
 globalThis.fetch=async()=>{requests++;return new Response('body')}
 const a=new AbortController()
 const work=warmGame(a.signal,'it')
 const listeners=()=>getEventListeners(document,'visibilitychange').length
 assert.equal(listeners(),2)
 document.dispatchEvent(new Event('visibilitychange'))
 assert.equal(listeners(),2)
 assert.equal(idles,0)
 document.hidden=false
 document.dispatchEvent(new Event('visibilitychange'))
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(listeners(),0)
 assert.equal(idles,2)
 a.abort()
 await work
 assert.equal(requests,0)
 assert.equal(getEventListeners(net,'change').length,0)
 document.hidden=true
 const b=new AbortController()
 const hidden=warmGame(b.signal,'it')
 b.abort();await hidden
 assert.equal(listeners(),0)
 document.hidden=false
 globalThis.requestIdleCallback=idle
 console.log('PASS · late wake, same and new owner, hidden, frozen idle callback, abort')
}
{
 const {warmGame}=await import('../src/lib/crossing/game-preload.ts?case=unloading')
 const owner=new AbortController(),attempts=[]
 globalThis.window=new EventTarget()
 globalThis.fetch=async url=>{
  attempts.push(url)
  if(attempts.length===1)setTimeout(()=>window.dispatchEvent(new Event('pagehide')),15)
  throw new TypeError('Load request cancelled')
 }
 await warmGame(owner.signal,'en',{chapter:2})
 assert.equal(attempts.length,1,'no more scene GETs between cancellation and pagehide')
 assert.equal(getEventListeners(owner.signal,'abort').length,0)
 assert.equal(getEventListeners(window,'pagehide').length,0)
 delete globalThis.window
 console.log('PASS · scene preload stops between a cancelled GET and pagehide')
}
for(const [chapter,files,data] of [
 [0,['crossing/sea.mp3']],
 [1,['crossing/forest.mp3','crossing/night/unwired.glb','crossing/night/grain.webp','crossing/night/slender-web.glb.gz']],
 [2,['crossing/store.mp3','crossing/garage/keypad-panel.glb','crossing/garage/giudizio.mp3']],
 [2,cameo,entrance.data],
 [3,['crossing/gianluca-dance.png']],
 [5,['crossing/fold.mp3']],
 [6,['crossing/alien-voice.mp3','crossing/descent.mp3','guest/take1.mp3','guest/take2.mp3','orbit/booth106.glb','guest/dog.glb','guest/shrk.glb']],
 [7,['crossing/repair.mp3','bari/bari.json']],
 [8,['crossing/adriatic.mp3','crossing/oldtown.mp3']],
 [9,['crossing/curtain.mp3']]
]){
 const {warmGame}=await import('../src/lib/crossing/game-preload.ts?case=opening-'+chapter+'-'+(data?.area||'start'))
 const owner=new AbortController(),player=new AbortController()
 const requests=[]
 // The English bank for Rome is already claimed by the shop case. Use
 // another real dub to keep the foreground deduplication active.
 const language=data?.area==='vault'?'es':'en'
 const prefix=chapter?'/cast-'+chapter+'-'+language+'-':'/sea-en-'
 globalThis.localStorage={getItem:k=>k==='cm.crossing.1'?JSON.stringify({chapter,data}):null}
 globalThis.fetch=async url=>{
  requests.push(url)
  const cacheable=files.includes(url.slice(root.length))||url.includes(prefix)||url.endsWith('/nova.mp3')
  return new Response('body for '+url,{headers:{'Cache-Control':cacheable?'max-age=600':'no-store'}})
 }
 try{
  await warmGame(owner.signal,language)
  const bank=requests.find(u=>u.includes(prefix))
  assert(bank,prefix)
  for(const url of [bank,...files.map(n=>root+n)]){
   assert(requests.includes(url),url)
   assert.equal(await (await sceneFetch(url,{signal:player.signal})).text(),'body for '+url)
   assert.equal(requests.filter(u=>u===url).length,1,url)
  }
  if(chapter===6){
   const late=root+'crossing/nova.mp3'
   await sceneFetch(late,{signal:player.signal})
   assert.equal(requests.filter(u=>u===late).length,2,'later tracks use normal HTTP cache')
  }
 }finally{owner.abort()}
}
console.log('PASS · one transfer for chapter voices, opening scores, cast, keypad and Bari map')
// Stop at the response headers on all four URLs. No other speculative
// asset (or car) should get ahead of the saved flight. Hand off a complete
// batch at production byte sizes. The first file's retention must not
// run out before the final slow request has handed over its last byte.
{
 const {warmGame}=await import('../src/lib/crossing/game-preload.ts?case=departure')
 const owner=new AbortController(),player=new AbortController(),requests=[]
 const gates=new Map(flightFiles.map(file=>[root+file,Promise.withResolvers()]))
 globalThis.localStorage={getItem:k=>k==='cm.crossing.1'?JSON.stringify({chapter:4}):null}
 let fleet=0,deadlines=0
 const clock=globalThis.setTimeout
 globalThis.setTimeout=(fn,ms,...args)=>{
  if(ms===12000)deadlines++
  return clock(fn,ms,...args)
 }
 Object.defineProperty(globalThis,'parked',{configurable:true,get(){fleet++}})
 globalThis.fetch=async (url,init)=>{
  requests.push(url)
  const gate=gates.get(url)
  if(!gate)return new Response('body')
  assert.equal(init.priority,'low')
  await gate.promise
  return new Response(readFileSync('public/'+url.slice(root.length)),{headers:{'Cache-Control':'max-age=600'}})
 }
 try{
  const job=warmGame(owner.signal,'en')
  const frame=()=>new Promise(done=>setImmediate(done))
  await frame()
  assert.deepEqual(requests,[...gates.keys()])
  for(const gate of gates.values()){
   assert.equal(fleet,0,'fleet overtook the saved flight')
   assert.equal(deadlines,0,'a flight file can expire before the last model arrives')
   assert.equal(requests.length,4)
   gate.resolve()
   await frame()
  }
  await job
  assert.equal(fleet,1)
  assert.equal(deadlines,4,'flight retention must still be time limited')
  for(const url of gates.keys()){
   const bytes=await (await sceneFetch(url,{signal:player.signal})).arrayBuffer()
   assert(readFileSync('public/'+url.slice(root.length)).equals(Buffer.from(bytes)))
   assert.equal(requests.filter(path=>path===url).length,1)
  }
 }finally{owner.abort();delete globalThis.parked;globalThis.setTimeout=clock}
 console.log('PASS · flight opens four parallel transfers before cars, complete handoff within 18 MiB')
}
hooks.deregister()
console.log('PASS · Rome Factory, bytes ahead',bytes(playing.slice(0,3)),'· room and active chapter priorities, save-data, cellular')

// Claim the same stream before headers or after the first packet. Closing
// the portfolio must not drop the scene, and exiting the scene must cancel.
const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function checkTransfer(mode){
 const url=root+'test-'+mode+'.glb'
 const room=new AbortController(),scene=new AbortController()
 let calls=0,netSignal,sink
 globalThis.fetch=async (key,{signal})=>{
  calls++
  assert.equal(key,url)
  netSignal=signal
  return new Response(new ReadableStream({
   start(c){
    sink=c
    c.enqueue(Uint8Array.of(1,2))
    signal.addEventListener('abort',()=>c.error(signal.reason),{once:true})
   }
  }))
 }
 const job=primeScene(url,room.signal)
 if(mode!=='before')await tick()
 const received=sceneFetch(url,{signal:scene.signal}).then(response=>response.arrayBuffer())
 await tick()
 room.abort()
 assert(!netSignal.aborted)
 if(mode==='leave'){
  scene.abort()
  assert(netSignal.aborted)
  await Promise.all([assert.rejects(job,{name:'AbortError'}),assert.rejects(received,{name:'AbortError'})])
 }else{
  sink.enqueue(Uint8Array.of(3,4))
  sink.close()
  await job
  assert.deepEqual(new Uint8Array(await received),Uint8Array.of(1,2,3,4))
 }
 assert.equal(calls,1)
}
for(const mode of ['before','during','leave'])await checkTransfer(mode)
const signal=new AbortController().signal
let calls=0
globalThis.fetch=async()=>new Response('valid',{status:++calls===1?503:200})
await primeScene('failed.mp3',signal)
assert.equal(await (await sceneFetch('failed.mp3',{signal})).text(),'valid')
assert.equal(calls,2)
await sceneFetch('demand.wav',{signal})
await primeScene('demand.wav',signal)
assert.equal(calls,3)
await primeScene('complete.opus',signal)
await sceneFetch('complete.opus',{signal})
assert.equal(calls,5)
const owner=new AbortController()
globalThis.fetch=async (_,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
const aborting=primeScene('cancel.glb',owner.signal)
owner.abort()
globalThis.fetch=async()=>new Response('new')
assert.equal(await (await sceneFetch('cancel.glb',{signal})).text(),'new')
await assert.rejects(aborting,{name:'AbortError'})
console.log('PASS · one GET before headers and mid-stream, full contents, transfer ownership, cancel, HTTP failure and cache release')

// Finish the room's transfer just before the chapter asks for its cast.
// The tests above still require ordinary files to be released immediately.
{
 const clock=globalThis.setTimeout,timers=new Set()
 const resident=new AbortController(),player=new AbortController()
 const model=new Uint8Array(64).fill(17)
 let count=0
 try{
  globalThis.setTimeout=(fn,ms,...args)=>{
   if(ms!==12000)return clock(fn,ms,...args)
   timers.add(fn)
   return undefined
  }
  globalThis.fetch=async url=>{
   count++
   const bytes=url.includes('large')?new Uint8Array(8*1024*1024):model
   return new Response(new ReadableStream({start(c){c.enqueue(bytes);c.close()}}),
    {headers:{'Cache-Control':url.includes('private')?'no-store':'max-age=600'}})
  }
  const warm=url=>primeScene(url,resident.signal,true)
  const take=(url,cache)=>sceneFetch(url,{signal:player.signal,cache})
  const name='/camera-mia/orbit/grey.glb'
  await warm(name);await warm(name)
  const result=await take(name)
  assert.equal((await result.body.getReader().read()).value,model)
  assert.equal(count,1)
  assert.equal(getEventListeners(resident.signal,'abort').length,0)
  await take(name)
  assert.equal(count,2,'a model can be consumed only once')
  for(const [url,mode] of [['expired.glb','expire'],['private.glb','no-store'],['retry.glb','reload']]){
   const before=count
   await warm(url)
   if(mode==='expire')for(const fire of timers)fire()
   await take(url,mode==='reload'?mode:undefined)
   assert.equal(count,before+2,mode)
  }
  await warm('large-1.glb');await warm('large-2.glb')
  const before=count
  await take('large-2.glb')
  assert.equal(count,before)
  await take('large-1.glb')
  assert.equal(count,before+1,'oldest entry must yield the byte budget')
  await warm('left.glb');resident.abort()
  await take('left.glb')
  assert.equal(count,before+3,'leaving discards unclaimed bytes')
  const terrain=new AbortController()
  for(const fail of [true,false]){
   const path='orbit/terrain-'+fail+'.webp'
   const start=count
   await primeScene(path,terrain.signal,true)
   let local
   const loader={async loadAsync(url){
    local=url
    const bytes=await resolveObjectURL(url).arrayBuffer()
    if(fail)throw Error('decode failed')
    return new Uint8Array(bytes)
   }}
   const map=sceneAsset(loader,path,player.signal)
   if(fail)await assert.rejects(map,/decode failed/)
   else assert.deepEqual(await map,model)
   assert.equal(count,start+1)
   assert.match(local,/^blob:/)
   assert.equal(resolveObjectURL(local),undefined,'decoder must release its object URL')
  }
  const cold='orbit/cold.webp'
  assert.equal(await sceneAsset({loadAsync:async url=>url},cold,player.signal),cold)
  const prior=count
  await primeScene(cold,terrain.signal,true)
  assert.equal(count,prior,'do not schedule a second transfer after a cold entry')
  terrain.abort()
 }finally{globalThis.setTimeout=clock;resident.abort()}
}
console.log('PASS · completed entry models, no second transfer, byte limit, expiry, retry and departure')

// A speculative request must not consume the real scene's first attempt.
// Simulate failure after transfer of ownership but before response headers.
for(const reason of ['offline','timeout','cancel','503','busy','404','still-down']){
 const url='crossing/handoff-'+reason+'.mp3'
 const buyer=new AbortController(),owner=new AbortController()
 const attempts=[]
 let settle,disposed=0
 globalThis.fetch=async (key,init)=>{
  assert.equal(key,url)
  attempts.push(init.priority)
  if(attempts.length===1)return new Promise((resolve,reject)=>{
   settle=()=>{
    if(reason==='offline')reject(new TypeError('Connection reset'))
    else if(reason==='timeout')reject(new DOMException('Timed out','AbortError'))
    else if(reason==='cancel'){buyer.abort();reject(buyer.signal.reason)}
    else resolve(new Response(new ReadableStream({cancel(){disposed++}}),{
     status:reason==='404'?404:503,headers:reason==='busy'?{'Retry-After':'30'}:{}
    }))
   }
  })
  assert.equal(init.signal,buyer.signal)
  return new Response('fresh',{status:reason==='still-down'?503:200})
 }
 const preload=primeScene(url,owner.signal)
 const real=sceneFetch(url,{signal:buyer.signal,priority:'high'})
 owner.abort()
 settle()
 const [bg,fg]=await Promise.allSettled([preload,real])
 if(reason==='cancel'){
  assert.equal(fg.status,'rejected');assert.equal(fg.reason.name,'AbortError')
  assert.deepEqual(attempts,['low'])
 }else if(reason==='busy'||reason==='404'){
  assert.equal(fg.value.status,reason==='404'?404:503)
  assert.deepEqual(attempts,['low'])
  assert.equal(disposed,0)
  await fg.value.body.cancel()
 }else{
  assert.deepEqual(attempts,['low','high'],reason)
  assert.equal(fg.value.status,reason==='still-down'?503:200)
  assert.equal(await fg.value.text(),'fresh')
  assert.equal(disposed,bg.status==='fulfilled'?1:0)
 }
}
console.log('PASS · only one foreground attempt after a failed handoff, respecting cancellation and Retry-After')

// A queued final packet may resolve reader.read() just before the scene
// takes over. Claiming must transfer that packet and close exactly once.
for(const mode of ['last','drained','cancel','lost']){
 const url=root+'relay-'+mode+'.glb',room=new AbortController(),buyer=new AbortController()
 let out,net,gets=0
 const a=Uint8Array.of(1,2),b=Uint8Array.of(3,4)
 globalThis.fetch=async (key,{signal})=>{
  gets++
  net=signal
  const res=new Response(new ReadableStream({start(c){
   out=c;c.enqueue(a)
   signal.addEventListener('abort',()=>c.error(signal.reason),{once:true})
  }}),{headers:{'X-Asset':'test'}})
  res.clone=()=>assert.fail('preload cloned the response')
  return res
 }
 const preload=primeScene(url,room.signal)
 await tick()
 if(mode==='last')out.enqueue(b)
 if(mode==='last'||mode==='drained')out.close()
 const res=await sceneFetch(url,{signal:buyer.signal})
 assert.equal(res.headers.get('X-Asset'),'test')
 const reader=res.body.getReader()
 assert.equal((await reader.read()).value,a)
 if(mode==='cancel'){
  await reader.cancel()
  assert(net.aborted)
  await assert.rejects(preload,{name:'AbortError'})
 }else if(mode==='lost'){
  out.error(new TypeError('connection lost'))
  await Promise.all([assert.rejects(reader.read(),/connection lost/),assert.rejects(preload,/connection lost/)])
 }else{
  if(mode==='last')assert.equal((await reader.read()).value,b)
  assert.equal((await reader.read()).done,true)
  await preload
 }
 assert.equal(gets,1)
 for(const signal of [room.signal,buyer.signal])assert.equal(getEventListeners(signal,'abort').length,0)
}
console.log('PASS · original chunks, final packet handoff, no clone, downstream cancellation and interrupted reads')

// Split the header at every offset, including within the gzip signature.
// HTTP Content-Length can be the compressed length on Pages.
const original=readFileSync('public/crossing/garage/keypad-panel.glb')
const compressed=gzipSync(original)
for(const packed of [false,true])for(const src of packed?[original,compressed]:[original]){
 for(let split=1;split<=12;split++){
  const response=new Response(new ReadableStream({start(c){
   c.enqueue(new Uint8Array());c.enqueue(src.subarray(0,split));c.enqueue(src.subarray(split));c.close()
  }}),{headers:{'Content-Length':String(compressed.length)}})
  let last=0
  const bytes=await readSceneGLB(response,signal,(n,total)=>{
   assert.equal(total,original.length);assert(n>=last&&n<=total);last=n
  },packed)
  assert.equal(last,original.length)
  assert(original.equals(Buffer.from(bytes)))
 }
}
for(const length of [0,11,12,100]){
 await assert.rejects(readSceneGLB(new Response(original.subarray(0,length)),signal),/Incomplete/)
}
for(const [offset,value] of [[0,0],[4,1],[8,0xffffffff],[8,48*1024*1024],[8,24]]){
 const invalid=Buffer.from(original.subarray(0,40))
 invalid.writeUInt32LE(value,offset)
 await assert.rejects(readSceneGLB(new Response(invalid),signal),/Invalid|Oversize/)
}
const stop=new AbortController()
let cancelled=false
const stalled=new Response(new ReadableStream({
 start(c){c.enqueue(original.subarray(0,20))},
 cancel(){cancelled=true}
}))
await assert.rejects(readSceneGLB(stalled,stop.signal,()=>stop.abort()),{name:'AbortError'})
assert(cancelled)
console.log('PASS · GLB header boundaries, gzip and server unpacking, byte equality, truncation, corrupt lengths and abort')

// A restart can leave an embedded image decoder running even after the
// transfer has finished. Neither the old callback nor a second start may
// install that model into a new visit.
{
 const {concert}=await import('../src/lib/crossing/mars-concert.ts')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const parse=GLTFLoader.prototype.parseAsync,fetchBefore=globalThis.fetch
 try{
  const owner=new AbortController(),show=concert(owner.signal)
  const decoding=Promise.withResolvers(),model=Promise.withResolvers()
  let requests=0,installed=0
  globalThis.fetch=async()=>{requests++;return new Response(original)}
  GLTFLoader.prototype.parseAsync=()=>{decoding.resolve();return model.promise}
  show.add('guest/delayed.glb',()=>installed++)
  assert.equal(requests,0)
  const job=show.start()
  await decoding.promise
  await show.start()
  show.dispose()
  model.resolve({scene:{}})
  await job
  assert.equal(requests,1)
  assert.equal(installed,0)
  assert.equal(getEventListeners(owner.signal,'abort').length,0)
  const next=concert(owner.signal)
  let aborted=false
  globalThis.fetch=async(url,{signal})=>new Promise((_,reject)=>{
   signal.addEventListener('abort',()=>{aborted=true;reject(signal.reason)},{once:true})
  })
  next.add('guest/stalled.glb',()=>installed++)
  const pending=next.start()
  owner.abort()
  await pending
  assert(aborted)
  assert.equal(installed,0)
 }finally{
  GLTFLoader.prototype.parseAsync=parse
  globalThis.fetch=fetchBefore
 }
 console.log('PASS · Mars concert defers models, starts once and cancels during transfer or decode')
}
