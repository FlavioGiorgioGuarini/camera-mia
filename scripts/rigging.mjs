import assert from 'node:assert/strict'
import {Box3,Group,MeshStandardMaterial,PlaneGeometry,Vector3} from 'three'
import {canvasSail,trimSkiff,spareSail} from '../src/lib/crossing/rigging.ts'
import {waterGrid,level} from '../src/lib/crossing/ocean.ts'
import {ferryman} from '../src/lib/crossing/ferryman.ts'

for(const high of [false,true]){
 const res=high?450:242
 const grid=waterGrid(high),legacy=new PlaneGeometry(90,90,res,res).rotateX(-Math.PI/2)
 const size=g=>g.index.array.byteLength+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)
 const p=grid.attributes.position,q=legacy.attributes.position
 assert.equal(p.count,q.count)
 assert.deepEqual(grid.index.array,legacy.index.array)
 for(let i=0;i<p.count;i++){
  assert.equal(p.getX(i),q.getX(i))
  assert.equal(p.getZ(i),q.getZ(i))
 }
 assert(size(grid)<size(legacy)*.66)
 console.log('Swell',res,'same XZ and indices',size(legacy),'to',size(grid),'bytes')
 const m=new MeshStandardMaterial()
 const bundle=spareSail(m,m,m,high)
 const bounds=new Box3().setFromObject(bundle,true)
 assert(Math.abs(bounds.min.y-.5)<.00001)
 assert(bounds.min.z>-.885&&bounds.max.z<-.555&&bounds.min.x>.16&&bounds.max.x<.6)
 const {sail,billow}=canvasSail(high),cloth=sail.attributes.position
 const pt=new Vector3()
 let clearance=1
 for(let j=0;j<=780;j++){
  billow(j*.1,1)
  for(let i=0;i<cloth.count;i++){
   pt.fromBufferAttribute(cloth,i)
   assert(sail.boundingSphere.containsPoint(pt))
   clearance=Math.min(clearance,pt.z+.04-.014,Math.hypot(pt.x,pt.z)-.05)
  }
 }
 assert(clearance>.03)
 console.log('Cloth',cloth.count,'vertices, min mast / stay gap',clearance.toFixed(5))
 // Test against the bent gunwale, including its 41 mm radius, along
 // every stroke. Sample both the wrapped and bare parts of the shaft.
 const rower=new Group(),body=new Group(),head=new Group()
 rower.add(body);body.add(head);body.position.set(.03,1.46,-1.22)
 const pose=ferryman(rower,body,head,m,m,m,high)
 const tip=new Vector3(),heel=new Vector3(),shaft=new Vector3()
 let gap=1,wet=0,dry=0
 const rail=[]
 for(let j=-150;j<=150;j++){
  const z=-.64+j*.002
  rail.push(new Vector3(.96*(1-.89*(z/2.63)**2)*(.67+.056*7.08),.113*7.08-.092+.022*z*z,z))
 }
 for(let frame=0;frame<60*6;frame++){
  pose(frame/60,false,1,tip,heel)
  if(tip.y<level(tip.x,tip.z,frame/60))wet++;else dry++
  for(let j=-52;j<=52;j++){
   const k=j*.004
   shaft.lerpVectors(heel,tip,(k-1.21)/.825)
   const z=Math.round((shaft.z+.64)*500)+150
   for(let i=z-38;i<=z+38;i++)gap=Math.min(gap,shaft.distanceTo(rail[i])-.041-.032)
  }
 }
 console.log('Rowlock',gap.toFixed(5),'m, immersed and free',wet,dry)
 assert(gap>.01&&wet&&dry)
 let guard=1
 for(let i=0;i<78*30;i++){
  const t=i/30
  body.position.y=1.46+Math.sin(t*1.23)*.045
  pose(t,false,1,tip,heel)
  // Outer orbital radius including the brass tube. Check the inboard
  // end of the handle and allow extra room for the hand on the grip.
  for(let n=0;n<=40;n++){
   const k=-.837+n*.01
   shaft.lerpVectors(heel,tip,(k-1.21)/.825)
   guard=Math.min(guard,shaft.distanceTo(body.position)-.328-(Math.abs(k+.735)<.006?.142:.036))
  }
 }
 console.log('Handle and orrery clearance',guard.toFixed(5))
 assert(guard>.012)
}
function sample(hz){
 const skiff=new Group(),trim=trimSkiff(),log=[]
 for(let i=0;i<78*hz;i++){
  const t=i/hz
  skiff.position.set(6.7,0,-18)
  trim(skiff,t,1/hz,1)
  assert(Math.abs(skiff.position.y-.131-level(6.7,-18,t))<.32)
  if(i%(hz/30)===0)log.push(skiff.position.y,skiff.rotation.x,skiff.rotation.z)
 }
 return log
}
const base=sample(120)
for(const hz of [30,60]){
 const deviation=Math.max(...sample(hz).map((v,i)=>Math.abs(v-base[i])))
 console.log('Tender',hz,'vs 120Hz',deviation.toFixed(6))
 assert(deviation<.035)
}
