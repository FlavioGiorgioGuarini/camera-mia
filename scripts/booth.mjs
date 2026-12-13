import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Group,Matrix4} from 'three'

// Resolve only the extensionless sibling TS imports used by these Astro modules.
// Test the actual InstancedMesh buffers without a camera, renderer or DOM.
const crossing=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(crossing.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const [{Batch,side},{festival,filmLength,filmClock,restoredLine},{mask},{puppet}]=await Promise.all([
 import('../src/lib/crossing/cinema-sets.ts'),import('../src/lib/crossing/cinema-films.ts'),
 import('../src/lib/crossing/cinema-masks.ts'),import('../src/lib/crossing/cinema-puppet.ts')
]).finally(()=>hooks.deregister())

assert.equal(festival.length,17)
assert.equal(filmLength,8)
const echo={lines:['a','b','c'],caption:'end'}
for(const reduced of [true,false]){
 const clock=t=>filmClock(t,reduced)
 assert.equal(clock(0).storyTime,0)
 assert(clock(3.88).storyTime<=4)
 assert(clock(4).storyTime>4)
 assert.equal(clock(7.5).storyTime,8)
 assert.deepEqual([.2,1.5,2.7,4].map(t=>restoredLine(echo,clock(t).frameTime,reduced)),
  reduced?Array(4).fill('end'):['a','b','c','end'])
}
const matrix=new Matrix4()
let peak=0,headPeak=0,poses=0
function check(group,capacity,performer){
 let crank,glove
 for(const mesh of group.children){
  assert(mesh.count<=capacity&&mesh.count<=mesh.instanceMatrix.count,'Instance buffer overflow')
  if(performer)peak=Math.max(peak,mesh.count)
  else headPeak=Math.max(headPeak,mesh.count)
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   const m=matrix.elements
   assert(m.every(Number.isFinite)&&matrix.determinant()>0,'Invalid or collapsed projectionist part')
   if(!performer||Math.abs(m[14]-.312)>.00001)continue
   // The axis of the eccentric handle should run through the centre of the palm.
   const radius=Math.hypot(m[0],m[1],m[2])
   if(mesh.geometry.type==='CylinderGeometry'&&Math.abs(radius-.034)<1e-5)crank=m.slice(12,14)
   if(mesh.geometry.type==='SphereGeometry'&&Math.abs(radius-.093)<1e-5)glove=m.slice(12,14)
  }
 }
 if(performer){
  assert(crank&&glove,'Missing eccentric handle or winding glove')
  assert(Math.abs(Math.hypot(Math.abs(crank[0])-.64,crank[1]-1.09)-.144)<1e-5)
  assert(Math.hypot(crank[0]-glove[0],crank[1]-glove[1])<1e-5,'Glove drifted off crank')
  poses++
  return crank
 }
}

// Ignore stale instances left beyond count when changing auditorium or blinking.
function snapshot(group){
 return group.children.flatMap(m=>m.count?[m.count,
  ...m.instanceMatrix.array.subarray(0,m.count*16),
  ...m.instanceColor.array.subarray(0,m.count*3)]:[])
}
function seamless(group,draw,label){
 draw(0)
 const a=snapshot(group)
 draw(1)
 const b=snapshot(group)
 assert(a.length>0&&a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-5),label)
}

for(const high of [false,true]){
 const heads=new Group(),actor=new Group()
 const head=new Batch(heads,70),body=new Batch(actor,176),pose=puppet(body,high)
 const profiles=new Set()
 for(let id=0;id<festival.length;id++){
  const col=festival[id][4],s=side(id),trim=0xffd690
  const headAt=(f,signal=-1)=>{
   head.begin();mask(head,id,f*2*Math.PI,signal,col,trim,high);head.end()
   check(heads,70,false)
  }
  const at=(f,signal=-1,reduced=false,gratitude=0)=>{
   pose(id,s,f*filmLength,signal,col,trim,reduced,gratitude)
   assert.equal(body.space,undefined,'Unreleased head transform')
   return check(actor,176,true)
  }
  seamless(heads,headAt,'Mask seam in room '+(id+1))
  // Compare the physical geometry, allowing two masks to have equal part counts.
  profiles.add(JSON.stringify(heads.children.flatMap(m=>m.count?
   [m.geometry.type,m.count,...m.instanceMatrix.array.subarray(0,m.count*16)]:[])))
  seamless(actor,at,'Winder or puppet seam in room '+(id+1))
  const initial=at(0)
  let travel=0
  for(let n=1;n<96;n++){
   const f=n/96
   const signal=id%7===0?Math.sin(Math.PI*f):-1
   headAt(f,signal)
   const p=at(f,signal)
   travel=Math.max(travel,Math.hypot(initial[0]-p[0],initial[1]-p[1]))
  }
  assert(travel>.28,'Winder is stationary in room '+(id+1))
  seamless(actor,f=>at(f,id%7===0?1:-1,true),'Reduced-motion seam in room '+(id+1))
  if(id%7===0)at(.49,0,false,1)
 }
 assert.equal(profiles.size,17,'Projectionist profiles should remain distinct')
}
console.log('Cinema · 17 mask and crank loops, both profiles,',poses,'poses, peak instances per shape',headPeak,'mask /',peak,'complete performer')
