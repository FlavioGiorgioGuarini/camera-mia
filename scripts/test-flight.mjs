import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from 'three'

const hook=registerHooks({resolve(name,context,next){
 if(name==='../awards-game')return {url:'data:text/javascript,export function award(){} export function unlock(){}',shortCircuit:true}
 return next(name.startsWith('.')&&!name.endsWith('.ts')&&!name.endsWith('.js')?name+'.ts':name,context)
}})
const {create}=await import('../src/lib/crossing/flight.ts').finally(()=>hook.deregister())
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
assert.deepEqual(phase,[1,2,3])
assert.deepEqual(played.map(p=>p.path),['score','roar','score','roar','roar','roar','roar'])
assert(played.filter(p=>p.path==='score').every(p=>p.node.loop))
level.dispose()
assert(played.every(p=>p.node.stopped))
console.log('PASS · full flight, 18 gates, 4 roar cues, original WAV, cold retry, pause offset, continuous score, no speech')
