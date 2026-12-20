import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from 'three'

const hook=registerHooks({resolve(name,context,next){
 if(name==='../awards-game')return {url:'data:text/javascript,export function award(k,n){if(k==="flight")globalThis.airAwards.push(n)} export function unlock(id){globalThis.medals.push(id)}',shortCircuit:true}
 return next(name.startsWith('.')&&!name.endsWith('.ts')&&!name.endsWith('.js')?name+'.ts':name,context)
}})
const {flightFiles}=await import('../src/lib/crossing/flight-files.ts')
const {create}=await import('../src/lib/crossing/flight.ts').finally(()=>hook.deregister())
globalThis.medals=[]
globalThis.airAwards=[]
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

// Exercise the real score switch once, including a pause during the first
// reveal. Track the decoded bed separately from the procedural voices.
const voices=new Set()
const repeatContext={...ctx,state:'running',sampleRate:48000,
 createGain(){
  const n=gain()
  n.gain.setTargetAtTime=value=>n.gain.target=value
  return n
 },
 createBuffer(_,len,rate){const data=new Float32Array(len);return {duration:len/rate,getChannelData:()=>data}},
 createBufferSource(){
  const original=ctx.createBufferSource()
  return {...original,playbackRate:{setValueAtTime(){}},
   connect(n){this.dest=n;return n},
   start(...args){if(this.buffer.path)original.start.apply(this,args);else voices.add(this)},
   stop(end){if(this.buffer.path)original.stop.call(this);else this.end=end},
   disconnect(){voices.delete(this)}
  }
 }
}
// The first orbit is a feint, even on a legacy NG+ save. Skip can only
// bypass the cinematic after a win, never an attack or a transformation.
for(const [stage,cycle,cleared,loss] of [[2,1],[3,9],[4,2],[5,11],[6,42],[3,2,true],[6,1,false,true]]){
 medals.length=airAwards.length=0
 const saves=[],forms=[],wins=[],colors=new Set(),gates=new Set()
 let d='',done=false,check=0,title=''
 const pilot={...w,cycle,audio:cycle===1&&!loss?{...w.audio,ctx:repeatContext}:undefined,scene:new T.Scene(),reduced:cycle>1,
  checkpoint:s=>saves.push(s),hud:(name,line)=>{title=name;d=line;if(d==='✓')check++},
  done:()=>done=true,hurt:()=>{assert(loss,'unavoidable hit '+title+' '+d);pilot.hp=0},
  form:(key,n)=>{assert.equal(key,'flight:0');assert(check>=26);check=0;forms.push(n)},
  victory:key=>{assert.equal(forms.at(-1),2);assert.deepEqual(airAwards,[3]);wins.push(key)}}
 const test=create(pilot,{phase:stage,encore:cleared})
 await test.ready
 test.resume()
 const heard=new Set()
 let paused=false
 const crown=pilot.scene.getObjectByName('Flight · crown')
 for(let i=0;i<2400&&!done&&pilot.hp>0;i++){
  const symbol=d[0],miss=loss&&title.includes('15 / 15')
  test.tick({dt:.05,skip:true,forward:miss?0:/↗|↖/.test(symbol)?1:/↘|↙/.test(symbol)?-1:0,
   right:miss?0:/←|↙|↖/.test(symbol)?-1:1})
  if(pilot.audio){
   repeatContext.currentTime+=.05
   for(const voice of voices)if(voice.end<=repeatContext.currentTime)voice.onended()
   const bed=played.findLast(p=>p.path==='score').node.dest.gain
   if(voices.size){
    assert.equal(bed.target,0)
    heard.add(forms.at(-1))
    if(!paused){paused=true;test.pause();assert.equal(voices.size,0);repeatContext.currentTime+=25;test.resume()}
   }
   if(wins.length){assert.equal(bed.target,1);assert.equal(voices.size,0)}
  }
  if(crown.visible){assert(pilot.driving);colors.add(crown.children[0].material.color.getHex())}
  if(forms.length&&title.includes(' / '))gates.add(title)
  if(!wins.length){assert.equal(medals.length,0);assert.equal(airAwards.length,0)}
 }
 test.dispose()
 const expected=cleared?[]:[0,1,2].filter(n=>n+4>=stage)
 assert.deepEqual(forms,expected)
 if(pilot.audio)assert.deepEqual([...heard],expected)
 assert.equal(colors.size,forms.length)
 assert.equal(gates.size,expected.reduce((a,n)=>a+[6,10,15][n],0))
 assert.equal(done,!loss)
 assert.deepEqual(wins,loss||cleared?[]:['flight:0'])
 assert.deepEqual(medals,loss||cleared?[]:[8])
 const remaining=[4,5,6].filter(n=>n>(stage===3?4:stage)).map(phase=>({phase}))
 assert.deepEqual(saves,loss||cleared?[]:[...remaining,{phase:3,encore:true}])
}
console.log('PASS · flight NG+ through 42, false exits, 3 forms + music, 31 gates, legacy orbit, all restores, final-gate death')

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
