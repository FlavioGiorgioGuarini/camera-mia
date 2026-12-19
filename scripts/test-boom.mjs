import assert from 'node:assert/strict'
import * as T from 'three'
import {microphone} from '../src/lib/boom.ts'
import {inspection} from '../src/lib/inspection.ts'

const ctx={fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){}}
globalThis.window=new EventTarget()
globalThis.document=Object.assign(new EventTarget(),{createElement:()=>Object.assign(new EventTarget(),{
 getContext:()=>ctx,setAttribute(){},setPointerCapture(){throw new DOMException('No capture','NotFoundError')}
})})
ctx.drawImage=()=>{}
const p=new T.Vector3(),v=new T.Vector3(),q=new T.Vector3(),dir=new T.Vector3(),local=new T.Matrix4()
const mm=x=>Number((x*1000).toFixed(3))
for(const lite of [true,false]){
 const root=new T.Group(),arm=microphone(root,lite),{head}=arm
 const [,lo,hi,wrist,balance,wire]=arm.moving
 const a=wire.geometry.attributes.position,n=lite?5:9
 root.position.set(.338,.202,-.081)
 // Count all triangles and mirror the material grouping under each rigid
 // pivot in studio.ts. The dynamic wire remains a separate mesh.
 const groups=new Map()
 let triangles=0
 root.traverse(o=>{
  if(!o.isMesh)return
  let r=o.parent
  while(!arm.moving.includes(r)&&r!==root)r=r.parent
  if(!groups.has(r))groups.set(r,new Set())
  groups.get(r).add(o.material)
  const g=o.geometry
  triangles+=(g.index?.count??g.attributes.position.count)/3
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
 })
 const batches=[...groups.values()].reduce((s,b)=>s+b.size,0)
 assert.ok(triangles<(lite?10494:26616)&&batches<=33)
 // Average each actual tube section, omitting the duplicate UV seam.
 const ties=head.children.filter(o=>o.geometry?.parameters?.radius===.00124)
 const pins=head.children.filter(o=>o.geometry?.parameters?.radiusTop===.0023)
 assert.equal(ties.length,16)
 assert.equal(pins.length,8)
 let pinOffset=0
 for(const tie of ties){
  const pos=tie.geometry.attributes.position,k=tie.geometry.parameters.radialSegments
  for(let i=0;i<3;i++){
   p.set(0,0,0)
   for(let j=0;j<k;j++)p.add(v.fromBufferAttribute(pos,i*(k+1)+j))
   p.divideScalar(k)
   if(i===1){
    const d=Math.min(...pins.map(o=>Math.hypot(p.x-o.position.x,p.z-o.position.z)))
    pinOffset=Math.max(pinOffset,d)
    assert.ok(p.y>-.064&&p.y<-.02)
   }else assert.ok(Math.hypot(Math.hypot(p.x,p.z)-.058,p.y+(i===0?.066:.018))<1e-6)
  }
 }
 assert.ok(pinOffset<.0002)
 const path=Array.from({length:a.count/n},()=>new T.Vector3())
 let elbow=1,cuff=1,clear=1,clipOffset=0,min=Infinity,max=0
 let checks=0
 for(let k=0;k<=64;k++){
  arm.pose(k/64)
  root.updateMatrixWorld(true)
  assert.ok(a.array.every(Number.isFinite))
  const version=a.version
  arm.pose(k/64)
  assert.equal(a.version,version,'idle wire upload')
  balance.getWorldPosition(p);head.worldToLocal(p)
  assert.ok(Math.abs(Math.hypot(p.x,p.z)-.045)<1e-6,'swivel through XLR')
  assert.ok(head.getWorldPosition(v).y>.7)
  const sleeve=new T.Box3().setFromObject(head,true)
  clear=Math.min(clear,sleeve.min.y-.639)
  let length=0
  for(const [i,x] of path.entries()){
   x.set(0,0,0)
   for(let j=0;j<n;j++)x.add(v.fromBufferAttribute(a,i*n+j))
   x.divideScalar(n).applyMatrix4(wire.matrixWorld)
   if(i)length+=x.distanceTo(path[i-1])
  }
  assert.ok(path[0].distanceTo(root.localToWorld(p.set(.003,.01,.019)))<1e-6)
  assert.ok(path.at(-1).distanceTo(head.localToWorld(p.set(0,-.154,0)))<1e-6)
  min=Math.min(min,length);max=Math.max(max,length)
  for(const mount of [lo,hi,wrist]){
   local.copy(mount.matrixWorld).invert()
   const clips=mount.children.filter(o=>o.geometry?.type==='LatheGeometry')
   assert.equal(clips.length,mount===wrist?0:3)
   p.copy(path[0]).applyMatrix4(local)
   for(let i=1;i<path.length;i++){
    v.copy(path[i]).applyMatrix4(local)
    dir.subVectors(v,p)
    // Closest point of each polyline segment to the joint in its plane.
    const u=T.MathUtils.clamp(-(p.x*dir.x+p.y*dir.y)/(dir.x*dir.x+dir.y*dir.y||1),0,1)
    q.lerpVectors(p,v,u)
    const gap=Math.max(Math.hypot(q.x,q.y)-(mount===hi?.0325:.026),Math.abs(q.z)-.025)-.0039
    if(mount===hi)elbow=Math.min(elbow,gap)
    if(mount===wrist)cuff=Math.min(cuff,gap)
    for(const {position:c} of clips)for(const y of [c.y-.0045,c.y,c.y+.0045]){
     if(p.y>y||v.y<=y)continue
     q.lerpVectors(p,v,(y-p.y)/dir.y)
     if(Math.abs(q.z-c.z)>.03||Math.abs(q.x-c.x)>.03)continue
     clipOffset=Math.max(clipOffset,Math.hypot(q.x-c.x,q.z-c.z))
     checks++
    }
    p.copy(v)
   }
  }
 }
 assert.equal(checks,65*6*3)
 assert.ok(clipOffset+.0039<.0054&&elbow>.001&&cuff>.004)
 assert.ok(clear>.025&&max-min<.003)
 root.userData.id='mic'
 let edge=0,poses=0
 const project=new T.Matrix4(),point=new T.Vector3()
 const render=(scene,camera)=>{
  camera.updateMatrixWorld();scene.updateMatrixWorld(true)
  scene.traverse(m=>{
   if(!m.isMesh)return
   project.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(m.matrixWorld)
   const attr=m.geometry.attributes.position
   for(let i=0;i<attr.count;i++){
    point.fromBufferAttribute(attr,i).applyMatrix4(project)
    edge=Math.max(edge,Math.abs(point.x),Math.abs(point.y))
   }
  })
  poses++
 }
 const preview=inspection({domElement:{width:960,height:540},getPixelRatio:()=>1,getViewport(){},
  setViewport(){},setScissor(){},setScissorTest(){},render},root,'NT1',true)
 const {canvas}=preview
 assert.equal(canvas.tabIndex,0)
 assert.equal(typeof canvas.onkeydown,'function')
 const pointer=(type,pointerId,clientX,clientY)=>window.dispatchEvent(Object.assign(new Event(type),{pointerType:'touch',pointerId,clientX,clientY}))
 for(const opening of [0,.5,1]){
  const id=1+2*opening
  canvas.onpointerdown({pointerType:'touch',pointerId:id,clientX:0,clientY:0})
  arm.pose(opening)
  for(let i=0;i<36;i++){
   pointer('pointermove',id,i*Math.PI/(.019*12),1.55*Math.sin(i*.68)/.016)
   preview.draw(1/60,null)
  }
  if(opening===1)preview.cancelDrag()
  else pointer(opening?'pointercancel':'pointerup',id,0,0)
  pointer('pointermove',id,999,999)
  preview.draw(1/60,null)
 }
 console.log('inspector',{poses,edge})
 assert(edge<=.955&&edge>.5&&poses===108)
 console.log({lite,triangles,batches,checks,clipErrorMm:mm(clipOffset),pinErrorMm:mm(pinOffset),
  elbowMm:mm(elbow),wristMm:mm(cuff),displayMm:mm(clear),lengthRangeMm:mm(max-min)})
}
