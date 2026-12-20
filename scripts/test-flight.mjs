import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from 'three'

const hook=registerHooks({resolve(name,context,next){
 if(name==='../awards-game')return {url:'data:text/javascript,export function award(){} export function unlock(id){globalThis.medals.push(id)}',shortCircuit:true}
 return next(name.startsWith('.')&&!name.endsWith('.ts')&&!name.endsWith('.js')?name+'.ts':name,context)
}})
const {flightFiles}=await import('../src/lib/crossing/flight-files.ts')
const {create}=await import('../src/lib/crossing/flight.ts').finally(()=>hook.deregister())
globalThis.medals=[]
const calls=[],phase=[],played=[]
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const localFetch=globalThis.fetch
globalThis.fetch=async url=>{
 if(String(url.url??url).startsWith('blob:'))return localFetch(url)
 const file=url.split('/').pop()
 calls.push(file)
 if(file==='liberty.glb'&&calls.filter(f=>f===file).length===1)return new Response(null,{status:503})
 if(file==='prison-song.mp3')return new Response('score fixture')
 return new Response(readFileSync('public/crossing/flight/'+file))
}
const gain=()=>({connect(){},disconnect(){},gain:{setTargetAtTime(){},setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}}})
const ctx={
 currentTime:0,createGain:gain,
 createBufferSource(){return {connect(n){this.dest=n},disconnect(){},start(t,at,len){played.push({path:this.buffer.path,at,len,t,node:this})},stop(){this.stopped=true}}},
 async decodeAudioData(bytes){
  if(bytes.byteLength<100)return {path:'score',duration:204}
  assert.equal(createHash('sha256').update(new Uint8Array(bytes)).digest('hex'),'57fb30d37f6b9c7bc5e142bf08f08cc4b62642b5c06a5e789fca2df34975bcea')
  const start=Buffer.from(bytes).indexOf('data')+8
  const samples=Float32Array.from(new Int16Array(bytes,start),x=>x/32768)
  return {path:'roar',duration:samples.length/24000,sampleRate:24000,getChannelData:()=>samples}
 }
}
let complete=false,detail=''
const unexpected=()=>assert.fail('Unwanted voice, previous score or damage')
const w={scene:new T.Scene(),camera:new T.PerspectiveCamera(68,16/9,.04,350),pos:new T.Vector3(),lang:'it',hp:1200,
 audio:{ctx,fx:gain(),musicBus:gain()},high:false,mild:false,reduced:false,it:true,
 checkpoint:s=>phase.push(s.phase),hud:(_,line)=>detail=line,done:()=>complete=true,
 line:unexpected,say:unexpected,hurt:unexpected,music:unexpected,sound:name=>assert.notEqual(name,'growl')}
const level=create(w)
const textures=await level.ready
assert(textures.length>=8)
assert.equal(calls.filter(s=>s==='liberty.glb').length,2)
assert.equal(played.length,0)
const king=w.scene.getObjectByName('Gojira'),statue=w.scene.getObjectByName('Liberty Chica')
assert(king&&statue)
level.resume()
for(let i=0;!complete&&i<2500;i++){
 const dt=.05
 ctx.currentTime+=dt
 const direction=detail[0]
 level.tick({dt,skip:false,forward:/↗|↖/.test(direction)?1:/↘|↙/.test(direction)?-1:0,right:/←|↙|↖/.test(direction)?-1:1})
 if(i===22){
  assert(king.visible&&statue.parent.visible)
  level.pause()
  assert(played.every(p=>p.node.stopped))
  ctx.currentTime+=45
  level.resume()
  assert(Math.abs(played[2].at-1.15)<.001)
  assert(Math.abs(played[3].at-.8)<.001)
  assert(played[3].len<3.3)
 }
}
assert(complete)
assert.deepEqual(medals,[8])
assert.deepEqual(phase,[1,2,3])
assert.deepEqual(played.map(p=>p.path),['score','roar','score','roar','roar','roar','roar'])
assert(played.filter(p=>p.path==='score').every(p=>p.node.loop))
level.dispose()
assert(played.every(p=>p.node.stopped))
console.log('PASS · full flight, 18 gates, 4 roar cues, original WAV, cold retry, pause offset, continuous score, no speech')

// A skipped ascent after winning the last wave still reaches orbit.
// Loading a save already in orbit cannot manufacture a new trophy.
for(const stage of [2,3]){
 medals.length=0
 const boarding=flightFiles(),at=calls.length,silent=played.length
 boarding.board()
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(calls.length-at,4)
 assert.equal(played.length,silent)
 const phases=[]
 let done=false
 const test=create({...w,flightFiles:boarding,scene:new T.Scene(),reduced:true,
  checkpoint:s=>phases.push(s.phase),done:()=>done=true},{phase:stage})
 await test.ready
 assert.equal(calls.length-at,4)
 test.resume()
 for(let frame=0;!done&&frame<600;frame++){
  const d=detail[0]
  test.tick({dt:.05,skip:stage===3||phases.includes(3),forward:/↗|↖/.test(d)?1:/↘|↙/.test(d)?-1:0,right:/←|↙|↖/.test(d)?-1:1})
 }
 test.dispose()
 assert(done)
 assert.deepEqual(phases,stage===2?[3]:[])
 assert.deepEqual(medals,stage===2?[8]:[])
}
console.log('PASS · flight boarding, four reads, no early playback, skip after victory vs orbit replay')

// Closing the game on the last foyer shot must not need a consumer in IV.
{
 const replies=globalThis.fetch
 let requested=0,cancelled=0
 try{
  globalThis.fetch=(_,{signal})=>new Promise((_,reject)=>{
   requested++
   signal.addEventListener('abort',()=>{cancelled++;reject(signal.reason)},{once:true})
  })
  const files=flightFiles()
  files.board();files.board()
  files.dispose();files.dispose()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(requested,4)
  assert.equal(cancelled,4)
 }finally{globalThis.fetch=replies}
}
console.log('PASS · cinema exit interruption cancels all four reads without restarting')

// Keep the other three requests pending. A permanent failure must release
// them, and a stalled request may start over only once.
async function failure(status,retryAfter=false){
 const calls=[],timers=new Set(),clock=globalThis.setTimeout,clear=globalThis.clearTimeout
 let cancelled=0,others=0
 try{
  globalThis.setTimeout=(fn,ms,...args)=>{
   if(ms!==18000)return clock(fn,ms,...args)
   const timer={fn}
   timers.add(timer);return timer
  }
  globalThis.clearTimeout=id=>{if(!timers.delete(id))clear(id)}
  globalThis.fetch=async (url,{signal,cache})=>{
   if(!url.endsWith('roar.wav'))return new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>{others++;reject(signal.reason)},{once:true})
   })
   calls.push(cache)
   if(status)return new Response('unavailable',{status,headers:retryAfter?{'Retry-After':'60'}:{}})
   const start=[...timers].at(-1)
   return new Response(new ReadableStream({
    start(out){
     out.enqueue(new Uint8Array(32))
     setImmediate(()=>{
      assert(!timers.has(start),'the first bytes did not extend the audio deadline')
      const deadline=[...timers].at(-1)
      deadline.fn()
     })
    },
    cancel(){cancelled++}
   }))
  }
  const files=flightFiles()
  if(status){
   files.board()
   await new Promise(resolve=>setImmediate(resolve))
  }
  const test=create({...w,scene:new T.Scene(),flightFiles:files})
  try{await assert.rejects(test.ready,status?new RegExp('New York '+status):{name:'AbortError'})}
  finally{test.dispose()}
  assert.deepEqual(calls,status?['default']:['default','reload'])
  assert.equal(others,3)
  assert.equal(cancelled,status?0:2)
  assert.equal(timers.size,0)
 }finally{
  globalThis.fetch=localFetch;globalThis.setTimeout=clock;globalThis.clearTimeout=clear
 }
}
await failure(429)
await failure(404)
await failure(503,true)
await failure(0)
console.log('PASS · flight respects permanent errors and Retry-After, stalled audio retries once, all readers released')
