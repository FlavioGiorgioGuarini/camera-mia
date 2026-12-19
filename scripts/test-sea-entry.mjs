import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import * as T from 'three'
import {spray,splashSamples,contact,extraction} from '../src/lib/sea-spray.ts'
import {horizon} from '../src/lib/horizon.ts'

const frame=new T.Group(),root=new T.Group()
frame.add(root)
const tick=horizon(root,true,new T.Texture())
assert.equal(root.children.length,2,'no extra water pass')
tick(1.7,.76)
const sea=root.children.find(mesh=>mesh.material.uniforms.wake&&mesh.renderOrder===3)
assert.equal(sea.material.uniforms.dusk.value,.76)
assert.equal(sea.material.uniforms.time.value,1.7)
const origin=new T.Vector3(1,-4,-12),update=spray(root),spritz=root.getObjectByName('Float spray')
function trajectory(fps){
 const h=[0,0]
 for(let frame=0;frame<=fps*3;frame++){
  const t=frame/fps
  update(t,origin,.05)
  if(!spritz.visible)continue
  assert(t>contact&&t<extraction+.75)
  const {drawRange:{count},attributes:{position}}=spritz.geometry
  assert(count>0&&count<=64&&spritz.position.y===origin.y+.05)
  const idx=+(t>=extraction)
  for(let i=0;i<count;i++){
   const height=position.getY(i)
   assert(height>0&&height<.51)
   h[idx]=Math.max(h[idx],height)
  }
 }
 assert(!spritz.visible)
 return h
}
const base=trajectory(120)
for(const fps of [18,30,60]){
 const a=trajectory(fps)
 for(let i=0;i<2;i++)assert(Math.abs(a[i]-base[i])<.006)
}
assert(base[0]>.24&&base[1]>.44)
for(const haul of [false,true]){
 const pcm=splashSamples(haul,24000)
 assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.95))
 assert(pcm[0]===0&&pcm.at(-1)===0)
 assert(pcm.some(x=>Math.abs(x)>.15))
 assert.deepEqual(pcm,splashSamples(haul,24000))
}
console.log('PASS · spray 18/30/60/120 fps · peak height (m)',base.map(v=>v.toFixed(3)))

const mocks={
 './objects-foley':'export const handling=0,passage=0',
 './award-sounds':'export const fanfare=0',
 './groove':'export const pitches=[],voice=0,panFor=0',
 './tactile':'export const tidalLoop=()=>{},movement=()=>[]',
 './catalog':'export const base=""',
 './balcony.css':'export {}',
 './awards-game':'export const award=()=>{},catalog=[],progress=()=>({})',
 './landing':'export const names=["catch"]',
 './angling':'export const duration=3.45,tackle=()=>({target(){},paint(){},hide(){}})',
 './abyss-launch':'export const secret=()=>({active:()=>globalThis.inDive,release(){},prepare(){},insist(){globalThis.inDive=true}})'
}
const hooks=registerHooks({resolve(id,context,next){
 if(id in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[id]),shortCircuit:true}
 return next(['./audio','./sea-spray'].includes(id)?id+'.ts':id,context)
}})
const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
const sources=[],filters=[]
function node(){
 return {connect(o){this.out=o;return o},disconnect(){this.out=null},start(){},stop(){this.onended?.()},
  gain:param(),pan:param(),frequency:param(),Q:param()}
}
class Context {
 currentTime=1
 state='running'
 createGain=node
 createChannelSplitter=node
 createChannelMerger=node
 createAnalyser=node
 createOscillator=node
 createStereoPanner=node
 createBufferSource(){const n=node();sources.push(n);return n}
 createBiquadFilter(){const n=node();filters.push(n);return n}
 createBuffer(c,n){return {length:n,getChannelData:()=>new Float32Array(n),copyToChannel(){}}}
 async suspend(){this.state='suspended'}
 async resume(){this.state='running'}
}
function element(){
 return {dataset:{},style:{},classList:{add(){},remove(){},toggle(){}},append(){},setAttribute(){},replaceChildren(){},focus(){}}
}
globalThis.AudioContext=Context
globalThis.window=new EventTarget()
globalThis.document=Object.assign(new EventTarget(),{documentElement:{lang:'it'},createElement:element})
const {tide,gameContext,hushSea,controls,update:mix}=await import('../src/lib/audio.ts')
const {fishing}=await import('../src/lib/balcony.ts')
hooks.deregister()
tide('inside')
const loop=sources[0],air=loop.out,level=air.out
assert.equal(air.frequency.value,1670)
const ctx=gameContext()
const trip=fishing(element(),new T.Scene(),new T.PerspectiveCamera(),new T.Group(),false,{},id=>id==='sash',()=>{},()=>{},()=>true)
trip.enter()
assert.equal(air.frequency.value,15900)
const keys=new Set(),aim=new T.Vector3()
for(let i=0;i<95;i++)trip.advance(1/30,keys,aim)
trip.start()
for(let i=0;i<120;i++)trip.advance(1/30,keys,aim)
assert.deepEqual(sources.map(s=>s.buffer.length),[264000,8880,12480])
assert.equal(sources.at(-1).out.out,level.out,'splash and sea share FX bus')
controls.fx=0;controls.cutoff=975;mix()
assert.equal(level.out.gain.value,0)
assert.equal(filters[0].frequency.value,975)
trip.start()
assert(trip.diving())
for(const d of [.1,.45,.85,1]){
 const prev=air.frequency.value
 tide('away',d)
 const freq=air.frequency.value
 assert(freq<prev)
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'))
 assert.equal(ctx.state,'suspended')
 document.hidden=false;document.dispatchEvent(new Event('visibilitychange'))
 assert.equal(ctx.state,'running')
 trip.resume()
 assert.equal(air.frequency.value,freq)
 assert.equal(level.gain.value,1-d*d)
 assert.equal(filters[0].frequency.value,975)
}
assert.equal(level.gain.value,0)
globalThis.inDive=false
trip.resume()
assert.equal(level.gain.value,1)
assert.equal(air.frequency.value,15900)
trip.stop()
assert.equal(level.gain.value,.59)
assert.equal(air.frequency.value,7650)
trip.enter();trip.resume()
assert.equal(sources.length,3,'single loop survives deck return')
assert.equal(level.gain.value,1)
trip.stop();hushSea()
assert(!air.out&&!level.out&&!loop.out)
console.log('PASS · surface loop, FX mute, separate EQ, tab suspension, room resume, deck return, cleanup')
