import {strict as assert} from 'node:assert'
import {registerHooks} from 'node:module'
import {Group,PerspectiveCamera,Raycaster,Vector3,Box3} from 'three'
import {entrance,approach,screenSeat,thresholdZ,gateZ,lobbyExit,hallShift} from '../src/lib/crossing/cinema-camera.ts'
import {drumSound} from '../src/lib/crossing/club-motor.ts'

const scope=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(scope.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const [{pocketGate},{shutter}]=await Promise.all([
 import('../src/lib/crossing/cinema-sets.ts'),import('../src/lib/crossing/club-passage.ts')
]).finally(()=>hooks.deregister())

const close=(a,b)=>assert(Math.abs(a-b)<.00001,`${a} vs ${b}`)
const eye=1.64
const camera=new PerspectiveCamera(79,393/852,.04,350)
const view=(q,y=eye)=>{
 camera.position.set(q.x,y,q.z)
 camera.rotation.set(q.pitch,q.yaw,0,'YXZ')
 camera.updateMatrixWorld(true)
}

// Paint is tested in the browser. Here we trace through the actual dynamic
// vertex positions, including the frame that previously looked into a door.
const original=globalThis.document
const ctx=new Proxy({}, {get:()=>()=>{}})
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>ctx}
}}
const opening=new Group()
const lift=shutter(opening,false)
if(original)globalThis.document=original
else delete globalThis.document
const mesh=opening.getObjectByName('NULL HOUR · curtain')
const ray=new Raycaster()
for(let i=0;i<=240;i++){
 const q=entrance(i/240,eye)
 view(q,q.y);lift(q.open)
 mesh.geometry.computeBoundingSphere()
 mesh.updateMatrixWorld()
 for(const x of [-.85,0,.85])for(const y of [-.5,0,.5]){
  ray.setFromCamera({x,y},camera)
  const hits=ray.intersectObject(mesh)
  if(i===0)assert(hits.length)
  if(i>=84)assert.equal(hits.length,0,'Sightline blocked at '+i)
 }
 if(Math.abs(q.z-thresholdZ)<.2)assert(q.open>.91)
}
const last=entrance(1,eye)
close(last.z,-1.02);close(last.x,.96);close(last.y,eye);close(last.yaw,.11)
close(last.pitch,-.18)
assert(entrance(1.48/3.76,eye).z<thresholdZ)

for(const final of [true,false]){
 const z=final?lobbyExit:gateZ,w=final?3.2:2.84
 const hall=new Group(),slide=pocketGate(hall,z,w,final?3.7:3.45,0xffbb60)
 for(const x of [0,-1.34,1.34,...final?[-2.35,2.35]:[]]){
  for(const start of [z+.6,z+2.7]){
   for(let frame=0;frame<=180;frame++){
    const q=approach(frame/180,x,start,x*3,.83,final)
    slide(q.open)
    if(frame===0){close(q.x,x);close(q.z,start)}
    if(frame===180){close(q.x,0);close(q.yaw,0);close(q.pitch,0);close(q.z,final?z-.1:hallShift+.1)}
    if(Math.abs(q.z-z)>.36)continue
    for(const leaf of hall.children){
     const box=new Box3().setFromObject(leaf)
     assert(box.distanceToPoint(new Vector3(q.x,eye,q.z))>.24,'Camera clipped the gate')
    }
   }
  }
 }
}

// Test all the screen vertices in both original camera fields of view,
// including a tall phone initially held in landscape then turned upright.
for(const fov of [68,79])for(const aspect of [320/900,393/852,375/812,1,16/9,852/393]){
 const seat=screenSeat(aspect,fov,eye)
 camera.aspect=aspect;camera.fov=fov;camera.zoom=seat.zoom;camera.updateProjectionMatrix()
 view({x:0,z:seat.distance-5.11,pitch:seat.pitch,yaw:0})
 assert(camera.position.z<10.98)
 for(const y of [3.19-2.105,3.19+2.105])for(let i=-24;i<=24;i++){
  const x=i*4.21/24
  const p=new Vector3(x,y,-5.11+x*x*.034).project(camera)
  assert(Math.abs(p.x)<.96&&Math.abs(p.y)<.64&&p.z<1,JSON.stringify({p,aspect,fov}))
 }
}

let played=0,ended=0
const audio={
 noise:{getChannelData:()=>new Float32Array(400)},
 ctx:{state:'running',sampleRate:48000,
  createBuffer(_,n){const a=new Float32Array(n);return {getChannelData:()=>a}},
  createBufferSource(){return {connect(){},disconnect(){},stop(){ended++},start(){
   const data=this.buffer.getChannelData(0)
   assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<.1))
   assert(data.some(n=>Math.abs(n)>.01))
   played++
  }}}
 }
}
for(const reduced of [true,false]){
 const motor=drumSound({audio,reduced})
 for(let i=0;i<=32;i++)for(let n=0;n<3;n++)motor.lift(i/32)
 motor.dispose()
 assert.equal(played,reduced?0:32);assert.equal(ended,played)
}
console.log('Club roll, 2 gate paths, 12 cinema framings and 32 mechanical stops OK')
