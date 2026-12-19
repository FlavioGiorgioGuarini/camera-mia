import assert from 'node:assert/strict'
import * as T from 'three'
import {ferryman} from '../src/lib/crossing/ferryman.ts'

const v=new T.Vector3(),p=v.clone(),tip=v.clone(),heel=v.clone()
const centre=v.clone(),direction=v.clone(),ray=new T.Raycaster()
const inverse=new T.Matrix4(),local=inverse.clone()
for(const high of [false,true]){
 const row=new T.Group(),body=new T.Group(),head=new T.Group()
 row.add(body);body.add(head)
 body.position.set(.03,1.46,-1.22)
 const [wood,brass,steel]=[0,1,2].map(()=>new T.MeshStandardMaterial())
 const pose=ferryman(row,body,head,wood,brass,steel,high)
 const pivot=row.children.find(c=>Math.abs(c.position.x-.967)<1e-6)
 const scull=pivot.children[0],grip=scull.children.find(c=>c.isGroup)
 const shaft=scull.children.find(o=>o.material===wood)
 const [upper,forearm]=row.children.slice(-2)
 const triangles=grip.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0)
 assert.equal(grip.children.length,3)
 assert(triangles<=1808)
 // Work in the wood's frame, not world Y. The circular envelope contains
 // the entire sixteen-sided handle, including during blade feathering.
 function clearance(group){
  let min=Infinity
  for(const o of group.children){
   local.multiplyMatrices(inverse,o.matrixWorld)
   const pos=o.geometry.attributes.position
   for(let j=0;j<pos.count;j++){
    v.fromBufferAttribute(pos,j).applyMatrix4(local)
    if(v.x<-.837||v.x>1.48)continue
    min=Math.min(min,Math.hypot(v.y,v.z)-(.023+.009*(v.x+.837)/2.317))
   }
  }
  return min
 }
 // Opposed rays through the actual hand and wood measure the air gap at
 // each contact. Tiny offsets avoid testing shared triangle edges.
 function gap(x,angle){
  centre.set(x+.000002,0,0).applyMatrix4(scull.matrixWorld)
  direction.set(0,Math.cos(angle+.0001),Math.sin(angle+.0001)).transformDirection(scull.matrixWorld)
  ray.set(centre,direction)
  const [pad]=ray.intersectObjects(grip.children,false)
  ray.set(p.copy(centre).addScaledVector(direction,.1),v.copy(direction).negate())
  const [timber]=ray.intersectObject(shaft,false)
  assert(pad&&timber)
  return pad.distance+timber.distance-.1
 }
 for(const motion of [1,.14]){
  let arm=Infinity,maxGap=0,probes=0
  for(let i=0;i<78*30;i++){
   const t=i/30
   body.position.y=1.46+.045*Math.sin(t*1.23)*motion
   pose(t,false,motion,tip,heel)
   row.updateMatrixWorld(true)
   inverse.copy(scull.matrixWorld).invert()
   arm=Math.min(arm,clearance(forearm))
   assert(Math.abs(upper.scale.y-1)<1e-6&&Math.abs(forearm.scale.y-1)<1e-6)
   assert(v.set(0,.37,0).applyMatrix4(upper.matrixWorld).distanceTo(forearm.position)<1e-6)
   assert(v.set(0,.37,0).applyMatrix4(forearm.matrixWorld).distanceTo(grip.getWorldPosition(p))<1e-6)
   if(i%30)continue
   assert(clearance(grip)>0)
   maxGap=Math.max(maxGap,gap(grip.position.x,0))
   for(let k=-2;k<=2;k++)for(let j=0;j<3;j++){
    const d=gap(grip.position.x+k*.023,(k===-2?-1:1)*(3+2*j)*Math.PI/8)
    assert(d>0)
    maxGap=Math.max(maxGap,d)
    probes++
   }
  }
  assert(arm>.02&&maxGap<.0002)
  console.log({high,motion,triangles,probes,forearmMm:arm*1000,maxGapMm:maxGap*1000})
 }
}
console.log('PASS · ferryman wrist, rigid links and fifteen opposing contact pads')
