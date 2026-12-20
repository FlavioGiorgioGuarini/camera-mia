import {strict as assert} from 'node:assert'
import {Group} from 'three'
import {emergence,chase,riseDuration} from '../src/lib/crossing/rome-pursuit.ts'
import {visage} from '../src/lib/crossing/rome-visage.ts'
import {legion} from '../src/lib/crossing/rome-legion.ts'

const start=emergence(0),end=emergence(riseDuration)
assert.equal(start.arise,0)
assert.equal(end.arise,1)
assert.equal(end.reach,0)
assert(Math.abs(end.at-8.72)<1e-8)
assert(emergence(3.43).reach>.95)
for(const high of [false,true]){
 const face=visage(high),boss=legion(new Group(),high,face.head)
 const jaw=face.head.children[0]
 function angle(energy,timbre=0,still=false,mild=false){
  face.animate(.5,0,0,mild,still,energy,timbre)
  return jaw.rotation.x
 }
 assert(angle(1,1)>angle(1,-1)&&angle(1,-1)>angle(0))
 assert(angle(1)>angle(1,0,false,true))
 assert.equal(angle(1,1,true),angle(0,0,true))
 face.animate(3.43,1,1,false,false,1,1)
 assert(jaw.rotation.x<=.48)
 for(let tick=0;tick<=24;tick++){
  const t=tick*riseDuration/24
  const {arise,reach}=emergence(t)
  boss.animate(t,0,arise,reach,false,false)
  face.animate(t,arise,reach,false,false)
  boss.rig.updateMatrixWorld(true)
  boss.rig.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
 }
}
for(const mild of [false,true]){
 const runs=[]
 for(const fps of [20,30,60,120]){
  const dt=1/fps,guard=chase(end.at),escape=chase(12)
  let last=end.at,feet=0,previous=false,primed=false
  const strikes=[]
  for(let i=0;i<fps*10;i++){
   const frame=guard.step(dt,17,1,1,mild)
   assert(frame.at>=last&&frame.at-last<11*dt)
   last=frame.at
   if(frame.contact){assert.notEqual(previous,frame.left);previous=frame.left;feet++}
   if(frame.strike){assert(primed);strikes.push(i*dt)}
   primed=frame.reach>.6
   // The runner starts within reach. Sprinting during the wind-up must work.
   const run=escape.step(dt,15+i*dt*6.97,12,1,mild)
   assert(!run.strike)
   if(i===fps*10-1)runs.push(run.at)
  }
  assert(feet===2&&strikes.length>=3)
  assert(strikes[0]>.35&&strikes[1]-strikes[0]>=(mild?3.7:2.6))
 }
 assert(Math.max(...runs)-Math.min(...runs)<.35)
}
console.log('Rome · wake, rig, footfalls, attack recovery and sprint at 20–120 Hz')
