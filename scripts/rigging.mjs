import assert from 'node:assert/strict'
import {Box3,Group,Line3,MeshStandardMaterial,PlaneGeometry,Vector3,Vector4} from 'three'
import {canvasSail,skiffCourse,skiffRail,skiffSkin,trimSkiff,spareSail} from '../src/lib/crossing/rigging.ts'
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

// Preserve the two original 24 x 4 grids. The only open contour is the
// gunwale, with opposite winding on every shared edge below the rail.
const edges=new Map()
const port=skiffSkin(-1),starboard=skiffSkin(1)
let triangles=0,vertices=0
for(const g of [port,starboard]){
 const p=g.attributes.position
 const key=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i).toArray().join(','))
 vertices+=p.count;triangles+=g.index.count/3
 for(let j=0;j<g.index.count;j+=3)for(let k=0;k<3;k++){
  const a=key[g.index.getX(j+k)],b=key[g.index.getX(j+(k+1)%3)]
  const id=a<b?a+':'+b:b+':'+a
  const edge=edges.get(id)??{n:0,sign:0}
  edge.n++;edge.sign+=a<b?1:-1;edges.set(id,edge)
 }
}
assert.equal(vertices,250);assert.equal(triangles,384)
let boundary=0
for(const [id,edge] of edges){
 if(edge.n===1){
  assert(id.split(':').every(k=>Number(k.split(',')[1])>.2199),'gap at keel or stem')
  boundary++
 }else assert(edge.n===2&&edge.sign===0,'reversed or overlapping hull faces')
}
assert.equal(boundary,48)

// Measure to the chords used by the tube, including between plank nodes.
const rail=skiffRail(port,starboard),loop=rail.parameters.path.getSpacedPoints(40)
assert(rail.parameters.closed&&rail.index.count/3===400&&rail.attributes.position.count<=252)
const chords=loop.slice(1).map((b,i)=>new Line3(loop[i],b))
const query=new Vector3(),nearest=new Vector3()
let gap=0
for(const {attributes:{position:p}} of [port,starboard])for(let i=0;i<24;i++){
 const a=new Vector3().fromBufferAttribute(p,i),b=new Vector3().fromBufferAttribute(p,i+1)
 for(let j=0;j<=20;j++){
  query.lerpVectors(a,b,j/20)
  let d=Infinity
  for(const chord of chords)d=Math.min(d,chord.closestPointToPoint(query,true,nearest).distanceTo(query))
  gap=Math.max(gap,d)
 }
}
assert(gap<.003)
console.log('Signal boat gunwale, maximum centreline offset (m)',gap)

// Compare travel to the horizontal projection of the actual rolled bow.
// Sample four possible last signals in landscape/portrait and both modes.
let slip=0,previous=0,steps=0,maxSlip=0,maxStern=0,maxTurn=0,peak=0,maxPose=0,freeboard=1,draft=1
const point=new Vector3()
for(const portrait of [0,1])for(const motion of [1,.14])for(const launch of [30,40,50,59]){
 const scale=1-.272*portrait
 let reference
 for(const hz of [120,60,30,18]){
  const skiff=new Group(),trim=trimSkiff(),trail=new Vector4(),log=[]
  const axis=new Vector3()
  let prior
  for(let i=-hz;i<=12*hz;i++){
   const t=launch+i/hz
   const yaw=skiffCourse(skiff,trail,t,i<0?undefined:launch,portrait,motion)
   trim(skiff,t,1/hz,motion,yaw)
   const {x,y,z}=skiff.position
   const span=Math.hypot(trail.z,trail.w)
   if(i<=0)assert(x===6.7*scale&&z===-18&&span===0)
   if(i>=10*hz)assert(Math.abs(x-22.7*scale)<1e-8&&z===-41)
   if(i>=11.76*hz)assert(span===0)
   if(i%(hz/6)===0)log.push(x,y,z,skiff.rotation.x,yaw,skiff.rotation.z)
   if(i>0){
    axis.set(1,0,0).applyQuaternion(skiff.quaternion)
    if(i<=10*hz){
     const course=Math.atan2(prior.z-z,x-prior.x)
     const actual=Math.atan2(-axis.z,axis.x)
     const old=.27+.14*Math.sin(t*.41)*motion
     previous+=Math.abs(Math.sin(Math.atan2(23,16*scale)-old))
     const lateral=Math.abs(Math.sin(course-actual))
     slip+=lateral;maxSlip=Math.max(maxSlip,lateral);steps++
    }
    if(span>.3){
     maxStern=Math.max(maxStern,Math.hypot(trail.x-x+1.36*axis.x,trail.y-z+1.36*axis.z))
     peak=Math.max(peak,span)
     assert(trail.z*axis.x+trail.w*axis.z<0,'wake ahead of bow')
    }
    maxTurn=Math.max(maxTurn,Math.abs(yaw-prior.yaw)*hz)
    // Test the undisturbed swell before the breaking wall is raised.
    if(t<65)for(const s of [-1,0,1]){
     point.set(1.71*.84*s,-.61+.1*s*s,0).applyQuaternion(skiff.quaternion).add(skiff.position)
     draft=Math.min(draft,level(point.x,point.z,t)-point.y)
     point.set(1.71*s,.22+.22*s*s,0).applyQuaternion(skiff.quaternion).add(skiff.position)
     freeboard=Math.min(freeboard,point.y-level(point.x,point.z,t))
    }
   }
   prior={x,z,yaw}
  }
  reference??=log
  for(let k=0;k<log.length;k++)maxPose=Math.max(maxPose,Math.abs(log[k]-reference[k]))
 }
}
assert(slip/steps<.004&&maxSlip<.03&&maxTurn<.47&&maxPose<.02)
assert(peak>7&&peak<8.5&&maxStern<.038)
assert(draft>.05&&freeboard>.17)
console.log('Signal boat',{vertices,triangles,steps,old:previous/steps,slip:slip/steps,maxSlip,maxStern,peak,maxPose,draft,freeboard})
