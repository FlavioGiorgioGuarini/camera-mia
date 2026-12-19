import assert from 'node:assert/strict'
import * as T from 'three'
import {controller,nearestPad} from '../src/lib/push.ts'

// Record the actual bars and LCD uploads while keeping Three geometry and rays.
const bars=Array(8).fill(0)
let frames=0
const ctx={
 scale(){},translate(){},fillText(){},
 fillRect(x,y,w,h){
  if(w===1280&&h===224){frames++;bars.fill(0)}
  if(w===10&&h===6&&this.fillStyle!=='#384251')bars[(x-135)/160]++
 }
}
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`)
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
const box=new T.Box3(),matrix=new T.Matrix4(),point=new T.Vector3()
for(const lite of [true,false]){
 const scene=new T.Group(),board=controller(scene,lite,'Camera Mia'),{pads}=board
 scene.updateMatrixWorld(true)
 const levels=Array(64).fill(0),steps=new Set()
 const tick=(dt,reduced=false)=>board.update(dt,[],steps,-1,levels,96,reduced)

 // Hit immediately after a refresh, in eight different columns. A weaker
 // simultaneous hit in the same row must not replace its peak.
 const before=frames,peaks=bars.map((_,r)=>12-r)
 for(let t=0;t<24&&frames===before;t++){
  for(let r=0;r<8;r++){
   levels[r*8+r]=peaks[r]/12*Math.exp(-12*t/120)
   levels[r*8+(r+1)%8]=levels[r*8+r]/3
  }
  tick(1/120,true)
 }
 assert.equal(frames,before+1)
 assert.deepEqual(bars,peaks)
 levels.fill(0);tick(.12,true)
 assert.ok(bars.every(value=>value===0))
 const quiet=frames
 for(let i=0;i<60;i++)tick(1/60)
 assert.equal(frames,quiet)

 // Probe the exposed backing between two pads, then compare every cap
 // with its real supporting surface through the complete 32-step travel.
 ray.ray.origin.set(-.103+.029125/2,.03,-.016625)
 const support=ray.intersectObject(scene)[0].point.y
 close(support,.00148)
 const g=pads.geometry
 g.computeBoundingBox()
 assert.equal(pads.count,64)
 assert.ok(pads.isInstancedMesh&&pads.userData.matrix)
 const rest=pads.instanceMatrix.array.slice()
 for(let depth=0;depth<=32;depth++){
  levels.fill(depth/32);tick(1/120)
  for(let i=0;i<64;i++){
   pads.getMatrixAt(i,matrix)
   box.copy(g.boundingBox).applyMatrix4(matrix)
   close(box.min.y,support)
   close(box.max.y,.005515-.00004*depth)
   assert.ok(box.max.x-box.min.x<.029125&&box.max.z-box.min.z<.021875)
   for(const p of [box.min,box.max]){
    assert.equal(nearestPad(p.x,p.z),i+1)
    assert.ok(pads.boundingSphere.containsPoint(p))
   }
   point.set(-.103+.029125*(i%8),.03,-.016625+.021875*(i>>3))
   ray.ray.origin.copy(point)
   const hit=ray.intersectObject(pads)[0]
   assert.equal(hit?.instanceId,i)
   close(hit.point.y,box.max.y)
  }
 }
 const versions=()=>[pads.instanceMatrix.version,pads.instanceColor.version]
 const struck=versions()
 tick(1/120)
 assert.deepEqual(versions(),struck)
 tick(1/120,true)
 assert.deepEqual(pads.instanceMatrix.array,rest)
 const still=versions()
 levels.fill(0);tick(1/120,true)
 assert.deepEqual(versions(),[still[0],still[1]+1])
 const triangles=pads.count*(g.index?.count??g.attributes.position.count)/3
 const bytes=(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)
 assert.ok(triangles<(lite?6912:19200))
 console.log({lite,triangles,bytes,contacts:33*64,peaks})
}
