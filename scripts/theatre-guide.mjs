import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from 'three'
import {guide} from '../src/lib/crossing/theatre-guide.ts'
import {annex,annexHeight,floor,fragments,reach} from '../src/lib/crossing/theatre-map.ts'
import {theatreHall} from '../src/lib/crossing/theatre-hall.ts'
import {performanceState} from '../src/lib/crossing/theatre-state.ts'

const start={x:0,y:0,z:1.65}
const allBut=(...ids)=>new Set(fragments.map((_,i)=>i+1).filter(id=>!ids.includes(id)))
assert.equal(guide(start,new Set()).id,10)
assert.equal(guide(start,allBut()),undefined)
// Box 15 is almost directly overhead, but the path to 8 is much shorter.
assert.equal(guide(fragments[11],allBut(8,15)).id,8)

// Refresh the bearing every 200 ms. The player still checks the floor every
// 7.4 cm and can only collect from within reach, never from a waypoint.
function walk(p,speed,found=new Set()){
 for(let tick=0;tick<1500;tick++){
  const hint=guide(p,found)
  if(found.size===23){assert.equal(hint,undefined);return tick}
  assert(hint,JSON.stringify(p))
  const {id,point:q}=hint
  assert(!found.has(id))
  if(reach(p,fragments[id-1])){found.add(id);continue}
  const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz)
  assert(dist>.00001,JSON.stringify({p,id,q}))
  const step=Math.min(dist,speed*.2),n=Math.ceil(step/.074)
  const {x:x0,z:z0}=p
  for(let i=1;i<=n;i++){
   const x=x0+dx*step/dist*i/n,z=z0+dz*step/dist*i/n,y=floor(x,z,p.y)
   if(y===undefined||y<1&&Math.hypot(x,z-9)<.58)assert.fail(JSON.stringify({id,p,q,x,z}))
   p={x,y,z}
  }
 }
 assert.fail('Guide stalled '+JSON.stringify({p,found:[...found]}))
}

for(const speed of [3.4,6.7]){
 const ticks=walk(start,speed)
 console.log('PASS · 23 fragments ·',speed,'m/s ·',ticks,'updates')
}
for(const p of [
 fragments[4],fragments[11],fragments[18],fragments[22],
 {x:6,y:1.5,z:19.5},{x:-6,y:19.5,z:19.5},
 {x:-8.7,y:.6,z:-9.5},{x:8.7,y:.6,z:-9.5},
 {x:-19.2,y:-2.1,z:-2.21},{x:18.1,y:0,z:2.24},
 {x:0,y:0,z:8.4},{x:2,y:0,z:-5.245}
])walk(p,6.7,allBut(10))
console.log('PASS · return from boxes, staircases, stage wings, ramps, music office, resonance vault, threshold and seats')

// Compare the actual instanced solids with the collision map. This catches
// a reachable waypoint whose route runs behind a panel or through a wall.
for(const high of [false,true]){
 const scene=new Scene()
 theatreHall(scene,high)(0,.5)
 scene.updateMatrixWorld(true)
 const solids=[]
 scene.traverse(m=>{if(m.isMesh&&!m.material.transparent)solids.push(m)})
 function cast(a,b){
  const delta=b.clone().sub(a)
  const ray=new Raycaster(a,delta.clone().normalize(),0,delta.length())
  return ray.intersectObjects(solids,false)[0]
 }
 for(const side of [-1,1]){
  let prev
  for(const d of [annex.door-.52,annex.door,15.2,16.9,annex.landing,18.5,19]){
   const x=d*side,y=annexHeight(x)
   assert.equal(floor(x,0,y),y)
   const eye=new Vector3(x,y+1.6,0)
   if(prev)assert.equal(cast(prev,eye),undefined)
   const surface=cast(eye,new Vector3(x,y-.05,0))
   assert(surface&&Math.abs(surface.point.y-y)<.01,'annex floor at x='+x)
   prev=eye
  }
  const pose={x:19*side,y:prev.y-1.6,z:0,pitch:0,yaw:side}
  const data=performanceState({v:1,phase:'search'}).snapshot(pose)
  assert.deepEqual(performanceState(data).state.pose,pose)
  const wing=new Vector3(9*side,2.8,-12)
  assert.equal(cast(wing,new Vector3(9*side,2.8,-22.3)),undefined)
  // The drop should be visible from the stage and leave the entire
  // walkable strip free on both sides, including fragment 22.
  for(const height of [1.32,2.8,6.1,10.4])for(let i=0;i<36;i++){
   const z=-13-i*(height>9?.258:.267)
   const hit=cast(new Vector3(10.58*side,height,z),new Vector3(11.02*side,height,z))
   assert.equal(hit?.object.name,'IX · Quinte di velluto')
   assert(hit.distance>.1)
  }
 }
 const {x,y,z}=fragments[21]
 const surface=cast(new Vector3(x,y+1.14,z),new Vector3(x,y+1.14,-24))
 assert(surface&&surface.distance>.52,'rotating frame of fragment 22')
 assert.equal(floor(x,surface.point.z,y),undefined)
}
console.log('PASS · instanced floors, annex saves, wing sightlines and fragment 22 clearance at both detail levels')
