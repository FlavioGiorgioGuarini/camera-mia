import './sea-guidance.mjs'
import './test-first-gesture.mjs'
import './rigging.mjs'
import './sluice.mjs'
import { strict as assert } from 'node:assert'
import { Group } from 'three'
import { flotation, level } from '../src/lib/crossing/ocean.ts'

// The water sampler and the spring solver must not depend on a browser clock.
function passage(rate, motion = 1) {
  const vessel = new Group(), step = flotation(), log = []
  for (let frame = 0; frame <= rate * 75; frame++) {
    const t = frame / rate
    step(vessel, t, 1 / rate, motion)
    const {x, y, z} = vessel.rotation, h = vessel.position.y
    assert(Math.abs(h - .045) < .64 && Math.max(Math.abs(x),Math.abs(y),Math.abs(z)) < .42)
    assert(Math.abs(h - level(0,0,t)) < .52)
    if (!motion) assert(x === 0 && y === 0 && z === 0)
    if (frame % (rate/30) === 0) log.push([h,x,y,z])
  }
  return log
}
const base = passage(120)
assert(Math.max(...base.map(f=>f[0])) - Math.min(...base.map(f=>f[0])) > .52)
for(const rate of [30,60]) {
  const diff = passage(rate).flatMap((f,i)=>f.map((n,j)=>Math.abs(n-base[i][j])))
  const max = Math.max(...diff)
  assert(max < .033)
  console.log('Swell',rate,'vs 120 Hz, max delta in m or rad',max.toFixed(5))
}
passage(30,0)
console.log('75s simulated, reduced-motion roll and pitch zero')

import { lantern } from '../src/lib/crossing/lantern.ts'
import { shore } from '../src/lib/crossing/shore.ts'
import { recoveredLamp } from '../src/lib/crossing/forest-tide.ts'
import { Texture } from 'three'
import { PerspectiveCamera } from 'three'
for(const rate of [30,60,120]){
  const vessel=new Group(), step=flotation()
  const {body,hinge,light,tick,immerse}=lantern(vessel,rate!==30)
  const wick=body.children.find(m=>m.material?.name==='Wick').material.uniforms
  let peak=0
  for(let i=0;i<78*rate;i++){
    const t=i/rate
    step(vessel,t,1/rate,1)
    tick(t,1/rate,t>=21?21:-5,t>=21,false)
    assert(wick.lean.value.length()<.05)
    assert(wick.glow.value.equals(light.color))
    const p=body.position.clone(),q=p.clone()
    assert(Math.abs(body.getWorldPosition(p).distanceTo(hinge.getWorldPosition(q))-.292)<1e-6)
    if(i===21*rate)assert(light.intensity>4.3 && light.color.g>light.color.r)
    peak=Math.max(peak,Math.abs(hinge.rotation.x),Math.abs(hinge.rotation.z))
  }
  assert(peak>.1 && peak<.85)
  tick(78,1/rate,21,true,true)
  assert(hinge.rotation.x===0 && hinge.rotation.z===0 && light.intensity<1.43)
  assert.equal(wick.lean.value.length(),0)
  immerse(0)
  assert.equal(wick.burn.value,1)
  immerse(1)
  assert(wick.burn.value<.22 && wick.lean.value.y<-.07)
  tick(0,0,-5,false,true)
  assert(wick.burn.value>=1 && wick.glow.value.r>wick.glow.value.g)
  console.log('Lantern',rate,'Hz, peak rad',peak.toFixed(4))
}
for(const reduced of [true,false]){
  const camera=new PerspectiveCamera()
  const land=shore(camera)
  assert.equal(land(0,reduced),!reduced)
  assert.equal(camera.children.length,reduced?0:1)
  if(!reduced){assert(camera.position.y<-1.1);assert.equal(land(3.33,false),false)}
  assert.equal(camera.children.length,0)
}

// The signal lamp makes it from the boat to the ground without its bracket.
// Reduced motion leaves the same bearing with the particles held in place.
for(const high of [true,false])for(const beacon of ['jade','amber']){
 const woods=new Group(),map=new Texture()
 const world={pos:new Vector3(0,.32,51),high,reduced:false}
 const tick=recoveredLamp(woods,map,world,beacon)
 const body=woods.getObjectByName('Washed ashore')
 assert(body)
 let light,swarm
 body.traverse(o=>{
  if(o.isPointLight)light=o
  if(o.geometry?.isInstancedBufferGeometry)swarm=o
 })
 assert.equal(swarm.geometry.instanceCount,high?57:29)
 tick(2,false)
 assert.equal(light.color.getHex(),beacon==='jade'?0x62eade:0xff9947)
 assert.equal(swarm.material.uniforms.clock.value,2)
 world.reduced=true
 tick(8,false)
 const held=swarm.material.uniforms.clock.value
 tick(12,false)
 assert.equal(swarm.material.uniforms.clock.value,held)
 assert.equal(swarm.visible,true)
 tick(13,true)
 assert.equal(swarm.visible,false)
}
for(const rate of [20,30,60,120]){
 const c=new PerspectiveCamera(),land=shore(c)
 let t=0
 while(t<5&&land(t,false,t>=.35,1/rate))t+=1/rate
 assert(t<1.2&&t>.95)
 assert.equal(c.children.length,0)
}
import { Scene, Vector3 } from 'three'
import { oarWake } from '../src/lib/crossing/scull.ts'

// Put the middle of the blade on the travelling surface, independent of frame rate.
for(const high of [false,true])for(const reduced of [false,true]){
  const scene=new Scene(),camera=new PerspectiveCamera(),rate=high?60:30
  const wake=oarWake({scene,camera,high,reduced})
  const water=scene.children.find(o=>o.geometry.attributes.pulseData)
  const spray=scene.children.find(o=>o.geometry.isInstancedBufferGeometry)
  const blade=new Vector3(),heel=new Vector3()
  function stroke(frame,wet){
    const t=frame/rate,h=level(2.4,-.8,t)+(wet?0:.55)
    blade.set(2.65,h-.2,-.8)
    heel.set(2.15,h+.2,-.8)
    wake.tick(t,1/rate,blade,heel)
  }
  for(let i=0;i<6;i++){
    stroke(i,false)
    assert(!water.visible&&!spray.visible)
  }
  stroke(6,true)
  assert(water.visible&&water.geometry.drawRange.count>0)
  const {position,pulseData}=water.geometry.attributes
  assert(Math.abs(position.getX(0)-pulseData.getX(0)-2.4)<.005)
  assert(Math.abs(position.getZ(0)-pulseData.getY(0)+.8)<.001)
  assert.equal(spray.visible,!reduced)
  if(!reduced)assert(spray.geometry.instanceCount>0&&spray.geometry.instanceCount<=(high?64:26))
  // A stationary submerged blade must not continuously spawn fresh splashes.
  for(let i=7;i<=2*rate;i++)stroke(i,true)
  assert(!water.visible&&!spray.visible)
  stroke(2*rate+1,false)
  assert(water.visible)
  let releases=0
  for(const item of [water.geometry,water.material,spray.geometry,spray.material]){
    item.addEventListener('dispose',()=>releases++)
  }
  wake.dispose();wake.dispose()
  stroke(2*rate+2,true)
  assert.equal(scene.children.length,0)
  assert.equal(releases,4)
}
console.log('Oar wake, surface contact, stillness, lift and cleanup in both profiles with and without reduced motion')

import {undertow,underAt,endAt} from '../src/lib/crossing/undertow.ts'
import {breakerSound,undertowSound} from '../src/lib/crossing/undertow-sound.ts'

// Render-independent checks for both ways out of the storm, with aspect
// changes mid-shot. The lantern is the old physical object, not a copy.
assert(Math.abs(endAt-underAt-6.6)<1e-6)
for(const high of [false,true])for(const reduced of [true,false]){
 const scene=new Scene(),boat=new Group(),camera=new PerspectiveCamera(65,1,.04,350)
 scene.add(camera,boat)
 const {body,hinge,light}=lantern(boat,high)
 const dive=undertow(scene,camera,boat,body,light,high)
 const shot=scene.getObjectByName('Undertow'),eye=scene.getObjectByName('The watcher')
 assert(!shot.visible&&body.parent===hinge)
 for(const answered of [false,true]){
  const lens=new Vector3()
  for(let frame=0;frame<=396;frame++){
   const t=frame/60
   camera.aspect=frame%2?393/735:1280/800
   dive(t,answered,reduced,false)
   camera.updateMatrixWorld()
   scene.updateMatrixWorld(true)
   assert(body.parent===shot&&shot.visible&&eye.visible===(t>=2.7))
   assert.equal(light.color.g>light.color.r,answered)
   assert(body.position.distanceTo(camera.position)>.35)
   if(t>1.3&&t<4.2){
    lens.copy(body.position).project(camera)
    assert(Math.max(Math.abs(lens.x),Math.abs(lens.y))<.96&&lens.z<1)
   }
   if(t>5.25&&t<5.9){
    lens.copy(eye.position).project(camera)
    assert(Math.max(Math.abs(lens.x),Math.abs(lens.y))<.51&&lens.z<1)
   }
   assert(camera.matrix.elements.every(Number.isFinite))
   if(reduced)assert(Math.abs(camera.rotation.z)<1e-8)
  }
  dive(5.5,answered,reduced,true)
  assert(!eye.visible)
 }
}
console.log('Overboard: 3176 samples, attached light, roll, framing, response colour and low intensity')

function cue(rescued,breaker=false){
 const starts=[],nodes=new Set(),buffers=[]
 const ctx={
  currentTime:0,
  createBuffer(channels,size,rate){
   const data=Array.from({length:channels},()=>new Float32Array(size))
   assert.equal(channels,2);assert(Math.abs(size/rate-(breaker?7.31:6.55))<.001)
   buffers.push(data);return {getChannelData:c=>data[c]}
  },
  createBufferSource(){
   return {connect(){},disconnect(){nodes.delete(this)},stop(){this.onended()},start(_,offset){starts.push(offset);nodes.add(this)}}
  },
  createGain(){return {connect(){},disconnect(){},gain:{cancelScheduledValues(){},setTargetAtTime(){}}}}
 }
 const audio=(breaker?breakerSound:undertowSound)(ctx,{})
 for(let i=-500;i<0;i++)audio.tick(i/60,rescued)
 assert.equal(starts.length,0)
 for(let i=0;i<60;i++){
  ctx.currentTime=i/60
  audio.tick(i/60,rescued)
 }
 assert.deepEqual(starts,[0])
 audio.pause();assert(!nodes.size)
 ctx.currentTime=5;audio.tick(1,rescued);audio.tick(4.5,rescued)
 assert.deepEqual(starts,[0,1,4.5]);assert.equal(nodes.size,1)
 audio.dispose();audio.tick(5,rescued);assert(!nodes.size)
 assert.equal(buffers.length,1)
 for(const data of buffers[0]){
  let peak=0
  for(const x of data)peak=Math.max(peak,Math.abs(x))
  assert(peak>.03&&peak<(breaker?.7:.25)&&Math.abs(data.at(-1))<.0001)
 }
 return buffers[0]
}
assert.deepEqual(cue(false,true),cue(false,true))
const bright=cue(true)
assert.deepEqual(bright,cue(true))
assert.notDeepEqual(bright,cue(false))
console.log('Submerged stereo: deterministic variants, pause, seek, release and peak')

import {landfallSound} from '../src/lib/crossing/shore-audio.ts'
// A fast pause after opening the eyes must silence both sides of the fade.
function beach(jade){
 const samples=[],starts=[],stops=[]
 const ctx={currentTime:0,
  createBuffer(channels,n,rate){
   assert.equal(channels,2)
   const data=[new Float32Array(n),new Float32Array(n)]
   samples.push(data)
   return {duration:n/rate,getChannelData:i=>data[i]}
  },
  createBufferSource(){
   return {connect(){},disconnect(){},stop(t){stops.push(t)},start(t,at){starts.push([this.buffer.duration,at])}}
  },
  createGain(){return {connect(){},disconnect(){},gain:{cancelScheduledValues(){},setTargetAtTime(){}}}}
 }
 const cue=landfallSound(ctx,{},jade)
 ctx.currentTime=.5;cue.wake();cue.wake()
 ctx.currentTime=.508;cue.pause()
 assert.equal(stops.length,3)
 assert(stops[1]<=.527&&stops[2]<=.527)
 ctx.currentTime=2;cue.resume();cue.resume()
 assert.deepEqual(starts.slice(0,2),[[6.4,0],[3.2,0]])
 assert(Math.abs(starts[2][1]-.008)<1e-6)
 cue.dispose();cue.resume();cue.wake()
 assert.equal(starts.length,3)
 for(const pair of samples)for(const channel of pair){
  let peak=0
  for(const sample of channel)peak=Math.max(peak,Math.abs(sample))
  assert(peak>.04&&peak<.16)
 }
 return samples
}
const jade=beach(true)
assert.deepEqual(jade,beach(true))
const amber=beach(false)
for(const i of [0,1])assert.notDeepEqual(amber[i],jade[i])
console.log('Landfall: both colours, steering, quiet mode, beam, cue volume and interrupted fades')
