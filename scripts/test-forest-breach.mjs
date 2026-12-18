import assert from 'node:assert/strict'
import * as T from 'three'
import {skyfall} from '../src/lib/crossing/forest-breach.ts'
import {scars} from '../src/lib/crossing/forest-crater.ts'
import {airborne} from '../src/lib/crossing/forest-flight.ts'
import {Ground,verge,trunkRadius} from '../src/lib/crossing/forest-space.ts'
import {hunter} from '../src/lib/crossing/forest-hunt.ts'

assert.equal(airborne(0),0)
assert.equal(airborne(3.41),0)
assert(Math.abs(airborne(1.705)-22)<.6)
for(const fps of [20,30,60,120]){
 const dt=1/fps
 function trial(opts={}){
  const ai=skyfall()
  const f={dt,player:{x:0,z:0},origin:{x:0,z:22},ground:new Ground(),yaw:0,
   pages:1,height:4,excluded:()=>false,...opts}
  const tick=()=>{
   const step=ai.update(f)
   if(step?.move)Object.assign(f.origin,step.move)
   return step
  }
  return {ai,tick,f}
 }
 for(const opts of [{mild:true},{pages:0},{busy:true},{blocked:true},{excluded:()=>true}]){
  const sim=trial(opts)
  for(let i=0;i<fps*10;i++)assert.equal(sim.tick(),undefined)
 }
 for(const profile of ['run','dodge','wall','reduced']){
  const sim=trial({reduced:profile==='reduced'}),cues=[]
  let peak=0,gone=0,stamp=0,foot=null,impacts=0
  for(let i=0;i<15*fps;i++){
   const shot=sim.tick()
   if(!shot)continue
   if(shot.cue)cues.push(shot.cue)
   peak=Math.max(peak,shot.rise)
   if(shot.dissolve===1&&shot.ghost)gone+=dt
   if(shot.move){
    assert.equal(shot.dissolve,1)
    assert(sim.f.ground.open(shot.move.x,shot.move.z,trunkRadius(sim.f.height),true))
   }
   if(shot.mark&&!foot){
    foot=shot.mark;stamp=i*dt
    if(profile==='run')Object.assign(sim.f.player,foot)
    if(profile==='wall'){
     sim.f.player.x=foot.x;sim.f.player.z=foot.z+1.6
     sim.f.ground.rect(foot.x,foot.z+.8,6,.12)
    }
   }
   if(shot.cue==='impact'){
    assert.equal(foot,shot.mark)
    assert(i*dt-stamp>=.76)
    assert.equal(shot.hit,profile==='run')
    assert.equal(shot.rise,0)
    impacts++
   }else assert(!shot.hit)
  }
  assert.equal(impacts,1)
  assert(gone>=2.01)
  assert(profile==='reduced'?peak===0:peak>21)
  if(profile==='dodge')assert.deepEqual(cues,['launch','impact','blink'])
 }
 const road=trial({road:true,player:{x:-1.94,z:-133.6},yaw:-.169,ground:verge(-132),pages:7,height:10})
 let strikes=0
 for(let i=0;i<fps*2;i++){
  const shot=road.tick()
  if(shot?.cue==='impact'){
   strikes++;assert(!shot.hit)
   assert(Math.hypot(shot.mark.x,shot.mark.z+145)>2.25)
   assert(shot.mark.z<-137&&shot.mark.z>-143)
   assert(road.f.ground.clear(2.5,-134,2.5,-145,.32))
  }
 }
 assert.equal(strikes,1)
 const brain=hunter();brain.signal(0,0)
 const f={...trial().f,x:0,z:0,distance:7,angle:0,pitch:0,walking:false,clear:true,
  woods:{ground:new Ground(),origin:{x:0,z:7},trunks:[],yaw:0,view:.8,excluded:()=>false}}
 assert.equal(brain.step(f).speed,0)
 assert(brain.step({...f,pressure:true}).speed>3)
}
// Real indexed ground, capped mesh pool and independently animated ejecta.
const soil=new T.PlaneGeometry(156,156,150,150).rotateX(-Math.PI/2)
const field={soil,floor:()=>0},scene=new T.Group()
const fx=scars(scene,field,false)
for(let i=0;i<20;i++)fx.update(.016,{cue:'impact',mark:{x:i*3,z:0}},false)
assert.equal(scene.children.length,7)
assert(field.floor(0,0)<-.58&&field.floor(57,0)<-.3)
assert.equal(field.floor(0,4),0)
assert(field.floor(57,0)>-.62)
assert(scene.getObjectByName('Ejecta').visible)
fx.update(1.7,undefined,false)
assert(!scene.getObjectByName('Ejecta').visible)
console.log('Skyfall, escape, pressure, road, ground damage and comfort passed at 20/30/60/120 Hz')
