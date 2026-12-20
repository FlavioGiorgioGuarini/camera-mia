import {strict as assert} from 'node:assert'
import {registerHooks} from 'node:module'
import {Group,PerspectiveCamera,Raycaster,Vector3,Box3,Matrix4} from 'three'
import {entrance,approach,screenSeat,watchingScreen,walkIn,walkOut,side,spans,doorZ,theatreMount,wallX,hinge,thresholdZ,gateZ,lobbyExit,hallShift} from '../src/lib/crossing/cinema-camera.ts'
import {drumSound} from '../src/lib/crossing/club-motor.ts'

const scope=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(scope.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const [{pocketGate},{shutter},{doors,iris}]=await Promise.all([
 import('../src/lib/crossing/cinema-sets.ts'),import('../src/lib/crossing/club-passage.ts'),
 import('../src/lib/crossing/cinema-doors.ts')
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
const ctx=new Proxy({}, {get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}})
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>ctx}
}}
const opening=new Group()
const lift=shutter(opening,false)
const foyer=new Group()
const leaves=doors(foyer,false)
if(original)globalThis.document=original
else delete globalThis.document
const mesh=opening.getObjectByName('GNLC TATOO · curtain')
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
// The reduced-motion cut must actually show the booth and the floor.
const booth=entrance(.58,eye)
assert.equal(booth.open,1)
for(const aspect of [360/852,390/844,1,16/9,2.4]){
 camera.aspect=aspect
 camera.updateProjectionMatrix()
 view(booth,booth.y)
 for(const point of [[-13.65,.365,-9],[-13.6,2.39,-9],[-7.68,-2.36,-6.03]]){
  const p=new Vector3(...point).project(camera)
  assert(Math.abs(p.x)<.91&&Math.abs(p.y)<.82&&p.z<1,'club framing '+[aspect,...point])
 }
}
camera.aspect=393/852
camera.updateProjectionMatrix()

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
 // Use Three's actual camera projection as an independent oracle. The previous
 // angle-only test counted time even with the centre outside a narrow phone.
 for(const x of [-.54,0,.54])for(const offset of [0,.16,.28,.46,-.46,Math.PI])for(const dy of [0,-.489,.458]){
  const z=seat.distance-5.11,yaw=Math.atan2(x,seat.distance)+offset,pitch=seat.pitch+dy
  view({x,z,pitch,yaw})
  const p=new Vector3(0,3.19,-5.11).project(camera)
  const playing=watchingScreen(x,z,eye,yaw,pitch,camera)
  if(p.z>1||Math.abs(p.x)>=.8||Math.abs(p.y)>=.8)assert(!playing)
  if(!offset&&!dy)assert(playing)
  if(!x&&aspect<.5&&offset===.46&&!dy)assert(!playing)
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

// Trace the actual doors, on both sides, from the corridor and through
// their opened centres. Check that the hinge pins remain fixed in space.
for(const s of [-1,1]){
 const walls=spans(s)
 const count=s===1?8:9
 assert.equal(walls.length,count+1)
 assert(walls.every(w=>w.length>0))
 close(walls.reduce((n,w)=>n+w.length,0)+count*2*hinge,97)
}
const [solid,print,spill]=foyer.children
const swingMatrix=new Matrix4()
const paintMatrix=new Matrix4()
for(let i=0;i<17;i++){
 const s=side(i),z=doorZ(i),mount=theatreMount(i)
 for(const w of spans(s))assert(Math.abs(w.middle-z)+.0001>=w.length/2+hinge)
 for(let k=0;k<=20;k++){
  leaves.swing(i,k/20)
  for(const h of [-1,1]){
   const j=i*2+(h>0?1:0)
   solid.getMatrixAt(j,swingMatrix);print.getMatrixAt(j,paintMatrix)
   assert(swingMatrix.equals(paintMatrix))
   const pin=new Vector3(h*hinge/2,0,0).applyMatrix4(swingMatrix)
   close(pin.x,s*wallX);close(pin.z,z+s*h*hinge)
  }
  if(k===0||k===20){
   assert.equal(spill.visible,k>0)
   for(const shift of [-.36,.36]){
    ray.set(new Vector3(0,eye,z+shift),new Vector3(s,0,0))
    assert.equal(ray.intersectObject(solid).length>0,k===0)
    assert.equal(ray.intersectObject(print).length>0,k===0)
   }
  }
 }
 leaves.swing(i,0)
 for(const [aspect,fov] of [[320/812,79],[393/774,79],[1440/900,68],[21/9,68]]){
  const seat=screenSeat(aspect,fov,eye)
  for(const sign of [-1,1]){
   const from={x:sign*2.35,z:z-1.95*sign,yaw:6.25*sign,pitch:1.32*sign}
   const start=walkIn(i,0,from,eye,aspect,fov)
   close(start.x,from.x);close(start.z,from.z)
   close(Math.cos(start.yaw-from.yaw),1);close(start.pitch,from.pitch)
   let crossings=0
   for(let j=0;j<=120;j++){
    const q=walkIn(i,j/120,from,eye,aspect,fov)
    if(s*q.x>=wallX-.26&&s*q.x<wallX+hinge){
     close(q.z,z);close(q.yaw,mount.yaw)
     assert(q.open>.45,'Blocked path '+i+' at '+j)
     crossings++
    }
   }
   assert(crossings>0)
   const end=walkIn(i,1,from,eye,aspect,fov)
   close(end.x,mount.x-s*(seat.distance-5.11))
   close(end.z,z);close(end.y,eye);close(end.pitch,seat.pitch)
   close(end.yaw,mount.yaw);close(end.zoom,seat.zoom)
  }
 }
 const out=walkOut(i,1,eye)
 close(out.open,0);close(out.yaw,0);close(out.x,0);close(out.z,z)
}
const cover=iris(camera),mask=camera.children.at(-1)
cover(1);assert(mask.visible);assert(mask.material.uniforms.radius.value<0)
cover(0);assert(!mask.visible)
console.log('17 screening rooms, 34 working leaves and 136 camera paths OK')
