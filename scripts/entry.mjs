import assert from 'node:assert/strict'
import * as T from 'three'
import {piazzaCamera,stepOff,revealAt,releaseAt,rampPitch,thresholdTime,crossingAt,throughXII,unlock} from '../src/lib/crossing/rome-entry.ts'
import {flightFromXII} from '../src/lib/crossing/rome-flock.ts'
import {porta} from '../src/lib/crossing/rome-gate.ts'

// Use unbatched primitives with the same local axes as Art, without the
// browser-only canvas texture generators. Test both moving leaves in world space.
const shapes={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,14),pool:new T.PlaneGeometry().rotateX(-Math.PI/2)}
const surface=new T.MeshBasicMaterial({side:T.DoubleSide})
const art={
 box(parent,...args){this.put(parent,'box',...args)},
 put(parent,shape,color,x,y,z,w,h,d,ry=0,finish,rx=0,rz=0){
  assert.ok(shapes[shape],shape)
  const object=new T.Mesh(shapes[shape],surface)
  object.position.set(x,y,z)
  object.rotation.set(rx,ry,rz,'YXZ')
  object.scale.set(w,h,d)
  parent.add(object)
 }
}
for(const high of [false,true]){
 const root=new T.Group()
 const {door,open}=porta(art,root,high)
 const passable=(t,z)=>{
  open(t)
  root.updateMatrixWorld(true)
  const ray=new T.Raycaster(new T.Vector3(97.5,1.62,z),new T.Vector3(-1,0,0),0,releaseAt)
  return ray.intersectObject(door,true).length===0
 }
 for(const z of [-.22,.22]){
  assert.equal(passable(0,z),false)
  assert.equal(passable(1,z),true)
  assert.equal(passable(0,z),false)
 }
 for(let z=-.8;z<=.8;z+=.1)assert.ok(passable(.83,z))
 const flock=new T.Group()
 const update=flightFromXII(flock,high)
 const [birds]=flock.children
 assert.equal(flock.children.length,1)
 assert.equal(birds.visible,false)
 update(.5)
 assert.equal(birds.visible,true)
 const vertices=birds.geometry.attributes.position
 assert.ok(birds.geometry.index.array.every(i=>i<vertices.count))
 const pose=vertices.array.slice()
 update(1.7)
 assert.ok(vertices.array.every(Number.isFinite))
 assert.ok(vertices.array.some((p,i)=>Math.abs(p-pose[i])>.5))
 update(9.01)
 assert.equal(birds.visible,false)
}
const cam=new T.PerspectiveCamera()
const valid=()=>{
 assert.ok(cam.position.toArray().every(Number.isFinite))
 assert.ok(Math.abs(cam.quaternion.length()-1)<1e-6)
}
for(const aspect of [.45,.75,1,1.6,2.4]){
 cam.aspect=aspect
 for(let i=0;i<=revealAt*4;i++){
  const left=revealAt-i/4
  piazzaCamera(cam,new T.Vector3(97.5+left,0,0),left)
  valid()
  assert.ok(cam.position.x>97.5+left)
  stepOff(cam,new T.Vector3(97.5+left,0,0),left)
  valid()
  if(left===0){
   assert.ok(cam.position.distanceTo(new T.Vector3(97.5,1.64,0))<1e-8)
   assert.ok(cam.getWorldDirection(new T.Vector3()).x<-.99999)
  }
 }
}
for(const rate of [30,60,120]){
 const start=new T.Quaternion()
 let prev=0
 for(let i=0;i<=Math.ceil(thresholdTime*rate);i++){
  const t=i/rate,d=crossingAt(t)
  assert.ok(d>=prev&&d-prev<.15)
  if(d>=5)assert.ok(unlock(t)>.83,'leaves must clear the camera before crossing')
  throughXII(cam,start,t,d,0)
  valid()
  assert.ok(Math.abs(cam.position.z)<.28)
  prev=d
 }
 assert.equal(prev,releaseAt)
 assert.ok(prev<16)
 const floor=-8*(releaseAt-8.5)/Math.hypot(30,8)
 throughXII(cam,start,thresholdTime,releaseAt,floor)
 assert(cam.position.distanceTo(new T.Vector3(87.5,1.64+floor,0))<1e-8)
 const controller=new T.Quaternion().setFromEuler(new T.Euler(rampPitch,Math.PI/2,0,'YXZ'))
 assert(cam.quaternion.angleTo(controller)<1e-6,'the first walking frame must not snap the pitch')
}
console.log('PASS Roma XII · gate clearance and reset, flock, 5 camera aspects, 30/60/120 Hz')
