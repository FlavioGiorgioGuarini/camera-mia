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
 './landing':'export const names=["catch"],fishId=6,emptyHook=7',
 './finish':'export const surface=()=>{}',
 './abyss-launch':'export const secret=()=>({active:()=>globalThis.inDive,release(){},prepare(){},insist(){globalThis.inDive=true}})'
}
const hooks=registerHooks({resolve(id,context,next){
 if(id==='./landing'&&context.parentURL.endsWith('/angling.ts'))return next(id+'.ts',context)
 if(id in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[id]),shortCircuit:true}
 return next(['./audio','./bite','./sea-spray','./angling','./horizon'].includes(id)?id+'.ts':id,context)
}})
const param=()=>({value:0,steps:[],setTargetAtTime(v,t,d){this.value=v;this.steps.push([v,t,d])},
 setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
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
 createBufferSource(){const n=node();n.context=this;sources.push(n);return n}
 createBiquadFilter(){const n=node();filters.push(n);return n}
 createBuffer(c,n){return {length:n,getChannelData:()=>new Float32Array(n),copyToChannel(){}}}
 async suspend(){this.state='suspended'}
 async resume(){this.state='running'}
}
function element(){
 return {dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},append(){},setAttribute(){},replaceChildren(){},focus(){}}
}
globalThis.AudioContext=Context
globalThis.window=new EventTarget()
const previousHeight=globalThis.innerHeight
globalThis.innerHeight=640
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
function land(){
 trip.start()
 for(let i=0;i<120;i++){
  if(i===54)trip.start()
  trip.advance(1/30,keys,aim)
 }
}
land()
assert.deepEqual(sources.map(s=>s.buffer.length),[264000,8880,12480])
assert.equal(sources.at(-1).out.out,level.out,'splash and sea share FX bus')
controls.fx=0;controls.cutoff=975;mix()
assert.equal(level.out.gain.value,0)
assert.equal(filters[0].frequency.value,975)
land()
assert(!trip.diving(),'the fish cannot count as hardware')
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
assert.equal(sources.filter(s=>s.buffer.length===264000).length,1,'single loop survives deck return')
assert.equal(level.gain.value,1)
trip.stop()
// Exercise the real float, spray and balcony camera. Reverse the view
// during each transient while the water contact remains in world space.
controls.fx=.32;mix()
let checks=0,wrongIfFixed=0,worst=0
for(const fps of [18,30,60,120]){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),frame=new T.Group()
 const trip=fishing(element(),scene,eye,frame,false,{},id=>id==='sash',()=>{},()=>{},()=>true)
 const dt=1/fps,step=()=>{ctx.currentTime+=dt;trip.advance(dt,keys,aim)}
 trip.enter()
 for(let i=0;i<3*fps;i++)step()
 const count=sources.length,spray=scene.getObjectByName('Float spray')
 trip.start()
 let time=0
 for(const t of [contact,extraction]){
  if(t===extraction){
   while(time<1.8){step();time+=dt}
   trip.start()
  }
  const dir=t===contact?1:-1
  while(time<t-.31){step();time+=dt}
  trip.drag(dir*.33,0)
  while(time<t){step();time+=dt}
  const pan=sources.at(-1).out.pan,initial=pan.value
  let value=initial,target=initial,stamp=ctx.currentTime,lag=1
  const settle=at=>{value=target+(value-target)*Math.exp((stamp-at)/lag);stamp=at}
  trip.drag(-1.22*dir,0)
  for(let i=0;i<Math.round(fps*.12);i++)step()
  time+=Math.round(fps*.12)*dt
  assert(spray.visible)
  const p=spray.position.clone().applyMatrix4(eye.matrixWorldInverse)
  const expected=p.x/Math.hypot(p.x,p.z)
  if(initial*expected<0)wrongIfFixed++
  assert(pan.value*expected>0,'sound and spray must have the same bearing')
  assert(pan.steps.length>0&&pan.steps.length<=9,'at most 60 targets/s')
  // Integrate the scheduled smoothing up to 8 ms after this frame,
  // before even a 120 Hz display would deliver the next camera pose.
  for(const [v,at,d] of pan.steps){settle(at);target=v;lag=d}
  settle(ctx.currentTime+.008)
  assert(value*expected>0,'smoothed stereo output on the wrong side')
  worst=Math.max(worst,Math.abs(expected-pan.value))
  checks++
 }
 assert.equal(sources.length,count+2)
 const last=sources.at(-1),path=last.out
 trip.stop()
 assert(!last.out&&!path.out)
}
assert.equal(wrongIfFixed,checks)
assert(worst<.055)
console.log('PASS · stereo spray, cast and retrieval',{checks,wrongIfFixed,worst})

const quietScene=new T.Scene()
const quiet=fishing(element(),quietScene,new T.PerspectiveCamera(),new T.Group(),true,{},id=>id==='sash',()=>{},()=>{},()=>true)
quiet.enter();quiet.advance(1/30,keys,aim)
const active=sources.length
quiet.start()
for(let i=0;i<55;i++)quiet.advance(1/30,keys,aim)
quiet.start();quiet.advance(1/30,keys,aim);quiet.advance(1/30,keys,aim)
assert.equal(sources.length,active,'reduced mode skipped the two impacts')
assert(!quietScene.getObjectByName('Float spray'))
quiet.stop()

if(previousHeight===undefined)delete globalThis.innerHeight
else globalThis.innerHeight=previousHeight
hushSea()
assert(!air.out&&!level.out&&!loop.out)
console.log('PASS · surface loop, FX mute, separate EQ, tab suspension, room resume, deck return, cleanup')
