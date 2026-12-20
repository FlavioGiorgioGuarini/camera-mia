import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {etherFoley} from '../src/lib/crossing/ether-foley.ts'

// Exercise the controller and waypoint coordinates. No canvas or storage.
const art='data:text/javascript,'+encodeURIComponent(`
 const idle=()=>{},still={read:idle,update:idle}
 export const award=idle,buildSpace=()=>still,pressureSuit=()=>still,transit=()=>still,folio=()=>({...still,mesh:{}})
`)
const hooks=registerHooks({resolve(id,context,next){
 if(['../awards-game','./ether-space','./ether-art'].includes(id))return {url:art,shortCircuit:true}
 return next(id==='./ether-copy'?'./ether-copy.ts':id,context)
}})
const {create}=await import('../src/lib/crossing/ether.ts').finally(()=>hooks.deregister())

function rig(reduced=false,mild=false){
 let seed=45933
 const grain=Float32Array.from({length:32768},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1)
 const fx={},nodes=[],sources=[],buffers=[],saves=[],sounds=[]
 const param=()=>({value:0,events:[],setValueAtTime(v,t){this.events.push([v,t])},linearRampToValueAtTime(v,t){this.events.push([v,t])}})
 function node(object){
  const n=Object.assign({connect(next){return this.next=next},disconnect(){this.closed=true}},object)
  nodes.push(n);return n
 }
 const ctx={currentTime:0,state:'running',
  createBuffer(channels,length,sampleRate){
   assert.equal(channels,1)
   const data=new Float32Array(length),buffer={getChannelData:()=>data,sampleRate}
   buffers.push(buffer);return buffer
  },
  createBufferSource(){return node({playbackRate:param(),stop(t){this.stopAt=t??ctx.currentTime},
   start(t){assert.equal(t,ctx.currentTime);sources.push(this)}})},
  createGain(){return node({gain:param()})},
  createStereoPanner(){return node({pan:param()})}
 }
 const w={lang:'it',pos:new T.Vector3(),camera:new T.PerspectiveCamera(),scene:new T.Scene(),
  high:!reduced,reduced,mild,hp:1200,audio:{ctx,noise:{getChannelData:()=>grain},fx},
  music(){},sound(s){sounds.push(s)},hud(){},say(){},line(){},checkpoint(s){saves.push(s)}}
 function frame(level,inputs={},advance=.1){
  ctx.currentTime+=advance
  for(const s of sources)if(s.onended&&s.stopAt<=ctx.currentTime)s.onended()
  level.tick({time:ctx.currentTime,dt:1/60,right:0,forward:0,...inputs})
 }
 return {w,frame,ctx,fx,sources,nodes,buffers,saves,sounds}
}
{
 const {w,frame,saves}=rig()
 const level=create(w)
 frame(level,{pressed:true})
 assert.equal(w.guiding,true)
 w.pos.z=-3.1
 frame(level,{pressed:true})
 assert.equal(w.guiding,false)
 assert.equal(saves.length,0,'Stop at the end of the approach cannot turn into Read')
 frame(level,{pressed:true})
 assert.deepEqual(saves,[{type:'margin',pages:[0],open:0}])
 frame(level,{pressed:true})
 frame(level,{pressed:true})
 assert.equal(w.guiding,true)
 frame(level,{forward:1})
 assert.equal(w.guiding,false,'manual thrust cancels guidance')
 frame(level,{pressed:true})
 level.dispose()
 assert.equal(w.guiding,false)
}
for(const reduced of [false,true])for(const mild of [false,true]){
 const {w,frame,ctx,fx,sources,nodes,buffers,saves,sounds}=rig(reduced,mild)
 const level=create(w)
 frame(level)
 const visit=(x,pressed=false)=>{
  w.pos.set(x,0,-5);frame(level,{pressed},.7)
 }
 visit(-2.51)
 const first=sources[0],pan=first.next.next.pan.events[0][0]
 assert.equal(first.next.next.next,fx)
 assert(Math.abs(pan-(reduced?.3872:.88))<1e-6)
 visit(-2.59);visit(-2.48);visit(-2.85);visit(-2.52)
 assert.equal(sources.length,1,'boundary chatter')
 visit(-3.2);w.yaw=Math.PI;visit(-2.46)
 assert(Math.abs(sources[1].next.next.pan.events[0][0]+pan)<1e-6)
 visit(-2.46,true)
 assert.deepEqual(sounds,['chime'])
 assert.equal(saves.at(-1).open,0)
 frame(level,{pageTurns:1})
 assert.equal(sources.length,2,'no sound for a single page')
 frame(level,{pressed:true})
 assert.equal(sources.length,3)
 w.pos.set(3,1,-11)
 frame(level,{pressed:true})
 assert.equal(sources.length,3,'no beacon under a pickup on the same frame')
 assert.deepEqual(sounds,['chime','chime'])
 frame(level,{pageTurns:1})
 const forward=sources.at(-1),sweep=forward.next.next.pan.events
 assert.equal(saves.at(-1).open,0)
 assert.deepEqual(sweep.map(e=>e[0]),reduced?[0]:[.31,-.31])
 assert.equal(forward.next.gain.value,mild?.52:.79)
 frame(level,{pageTurns:-1})
 assert.deepEqual(sources.at(-1).next.next.pan.events.map(e=>e[0]),reduced?[0]:[-.31,.31])
 const before=sources.length
 for(let i=0;i<100;i++)frame(level,{pageTurns:1},.001)
 assert.equal(saves.at(-1).open,1)
 assert(sources.length-before<=2)
 assert(sources.filter(s=>!s.closed).length<=2)
 assert.equal(buffers.length,3)
 level.pause()
 assert(nodes.every(n=>n.closed))
 const held=sources.length
 level.resume(ctx.currentTime)
 frame(level)
 assert.equal(sources.length,held,'resume repeated the last turn')
 frame(level,{right:1});frame(level,{right:1})
 assert.equal(sources.length,held+1)
 level.dispose();level.dispose()
 assert(nodes.every(n=>n.closed))
 assert.equal(buffers.reduce((sum,b)=>sum+b.getChannelData(0).byteLength,0),71096)
 if(!reduced&&!mild)for(const buffer of buffers){
  const a=buffer.getChannelData(0),rms=Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length)
  const peak=Math.max(...a.map(Math.abs))
  assert(a.every(Number.isFinite)&&!a[0]&&!a.at(-1)&&peak<.13&&rms>.004&&rms<.04)
  console.log({samples:a.length,peak,rms})
 }
}
{
 const {w,frame,sources,nodes,sounds}=rig()
 const level=create(w,{pages:Array.from({length:17},(_,i)=>i),open:-1})
 frame(level)
 w.pos.set(0,2,-136.35);frame(level)
 assert.equal(sources[0].playbackRate.value,.75,'gate within 4.7 m')
 frame(level,{pressed:true})
 assert.deepEqual(sounds,['rush'])
 assert(sources[0].stopAt<Infinity,'gate release')
 level.dispose()
 assert(nodes.every(n=>n.closed))
}
{
 const {w,sounds}=rig()
 delete w.audio
 const fallback=etherFoley(w)
 fallback.turn(-1,4);fallback.pause();fallback.turn(1,1)
 assert.deepEqual(sounds,['click'])
}
const {w,ctx,sources,nodes}=rig()
const fx=etherFoley(w)
ctx.state='suspended';fx.turn(-1,4)
ctx.state='running';fx.pause();fx.turn(1,1)
assert.equal(sources.length,0)
fx.resume();fx.turn(1,1)
sources[0].onended();assert(nodes.every(n=>n.closed))
fx.dispose();ctx.currentTime=1;fx.turn(1,5)
assert.equal(sources.length,1)
console.log('PASS · stereo beacons, sheet turns, FX bus, single pickup, repeated inputs, pause, release and reduced motion')
