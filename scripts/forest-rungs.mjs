import {strict as assert} from 'node:assert'
import * as T from 'three'
import {forestRungs,rungReach,rungPCM} from '../src/lib/crossing/forest-rungs.ts'

for(let i=0;i<1400;i++){
 const y=i*.01
 for(const arm of [true,false]){
  const pair=[0,1].map(side=>rungReach(y,side,arm))
  assert(pair.some(t=>t.swing<.001))
  for(const [side,p] of pair.entries()){
   assert(Math.abs(p.y-rungReach(y+.01,side,arm).y)<.036)
   if(p.swing<.00001&&p.y>0)assert(Math.abs(Math.cos((p.y-.34)*Math.PI*2/.41)-1)<1e-6)
  }
 }
}
const noise=Float32Array.from({length:3181},(_,i)=>(i*1747%3181)/1590-1)
for(const name of ['metal','wood','below','breath','whisper']){
 const a=rungPCM(name,noise)
 assert(a.every(t=>Number.isFinite(t)&&Math.abs(t)<.85))
 assert(a.some(t=>Math.abs(t)>.3))
 assert(a[0]===0&&a.at(-1)===0)
}
for(const high of [false,true])for(const side of [-1,1]){
 const w={pos:new T.Vector3(),hp:1200,camera:new T.PerspectiveCamera(),scene:new T.Scene(),high,reduced:!high,mild:!high,yaw:0,pitch:0}
 const arms=forestRungs(w)
 const state={phase:'ladder',y:0,velocity:1,step:0,danger:.71,grip:.91,roll:0,side}
 let t=0
 function tick(){
  arms.update({dt:1/30,time:t+=1/30},state)
  w.scene.updateMatrixWorld(true)
  w.scene.traverse(n=>{
   assert(n.matrixWorld.elements.every(Number.isFinite))
   if(n.isMesh&&t<.05)for(const attr of Object.values(n.geometry.attributes))assert(attr.array.every(Number.isFinite))
  })
 }
 for(let i=0;i<=300;i++){
  const y=state.y=i/20,a=side*.71,r=3.08-1.24*T.MathUtils.smoothstep(y,14.16,15)
  w.pos.set(20+side*4.2+Math.sin(a)*r,y,-35+Math.cos(a)*r)
  tick()
 }
 state.phase='bridge'
 for(let i=0;i<=60;i++){
  state.step=i*.136;state.roll=.05*Math.sin(i*.27)
  w.pos.set(20+side*1.67*(1-i/30),15,-35)
  tick()
 }
 state.grip=1
 w.pos.set(20,15,-35)
 w.yaw=side*Math.PI/2
 tick()
 const pose=()=>w.scene.children[0].children.map(n=>n.getWorldPosition(new T.Vector3()))
 const rest=pose()
 for(const sign of [-1,1]){
  w.yaw=side*Math.PI/2+sign*Math.PI/2
  w.pitch=-.8
  tick()
  // Both hands remain on their rail. Only the near sleeve changes.
  const delta=pose().map((p,i)=>p.distanceTo(rest[i]))
  assert.equal(delta[0],0);assert.equal(delta[6],0)
  assert(delta[sign>0?2:8]>.03)
  assert(delta[sign>0?8:2]<1e-6)
 }
 arms.silence();assert.equal(w.scene.children[0].visible,false)
 arms.dispose();arms.dispose();assert.equal(w.scene.children.length,0)
}
console.log('Rungs · 1400 heights, alternating holds, 5 PCM samples, 2 sides, comfort, bridge and cleanup OK')
