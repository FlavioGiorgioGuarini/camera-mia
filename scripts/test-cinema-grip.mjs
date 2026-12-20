import assert from 'node:assert/strict'
import * as T from 'three'
import {registerHooks} from 'node:module'

const hooks=registerHooks({resolve(name,context,next){
 if(name==='./cinema-sculpt'||name==='./cinema-usher-forms')name+='.ts'
 return next(name,context)
}})
const {usher}=await import('../src/lib/crossing/cinema-usher.ts').finally(()=>hooks.deregister())
const v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone(),m=new T.Matrix4(),inv=m.clone()
const ray=new T.Raycaster()
// Signed clearance from the sloping base, tapered wall and both brass hoops.
function clearance(p){
 const r=Math.hypot(p.x,p.z)
 const base=-.356+Math.max(0,r-.001)*.006/.264
 const wall=.265+.116*(p.y+.35)/.644
 return Math.min(Math.max(base-p.y,r-wall),Math.hypot(r-.278,Math.abs(p.y+.32)-.017)-.011)
}
for(const high of [false,true])for(const reduced of [false,true]){
 const parent=new T.Group()
 const prefs={mild:false,reduced}
 const {body,animate,eye,metamorph}=usher(parent,high,prefs)
 const tin=body.children.find(g=>g.children.filter(o=>o.isGroup).length===7)
 const [fore,,,hand]=body.children.slice(-7)
 const mesh=hand.children[0],g=mesh.geometry
 assert.equal(hand.children.length,1)
 assert.equal(g.index.count/3,high?1750:792)
 const rest=new T.Matrix4()
 let frames=0,worst=0,arm=1
 function checkForearm(){
  for(const part of fore.children){
   m.multiplyMatrices(inv,part.matrixWorld)
   const pos=part.geometry.attributes.position
   for(let j=0;j<pos.count;j++)arm=Math.min(arm,clearance(v.fromBufferAttribute(pos,j).applyMatrix4(m)))
  }
 }
 for(const d of [1.64,3.01,6])for(let i=0;i<180;i++){
  const t=i/60,windup=d<3||t>1.15?0:t/1.15
  const flight=d>=3&&t>1.15&&t<1.6
  body.rotation.y=.83*t;body.position.set(.13,0,t)
  const prior=eye.position.clone()
  animate(t,1/60,d<2?0:windup?.011:.052,d,windup,t,flight)
  if(flight)assert(eye.position.equals(prior))
  parent.updateMatrixWorld(true)
  inv.copy(tin.matrixWorld).invert()
  m.multiplyMatrices(inv,hand.matrixWorld)
  if(!frames)rest.copy(m)
  assert(m.elements.every((x,j)=>Math.abs(x-rest.elements[j])<1e-6),'hand slipped during release')
  checkForearm()
  if(i%10===0){
   // Ray through the real triangulated tin and palm, including the throw.
   a.set(.01,-.33,-.135).applyMatrix4(tin.matrixWorld)
   b.set(0,-1,0).transformDirection(tin.matrixWorld)
   ray.set(a,b)
   const [base,palm]=ray.intersectObjects([...tin.children.slice(0,2),mesh],false)
   assert(base.object!==mesh&&palm.object===mesh)
   worst=Math.max(worst,palm.distance-base.distance)
  }
  frames++
 }
 // The grip is rigid relative to the prop. Check triangle interiors once.
 const pos=g.attributes.position
 for(let j=0;j<g.index.count;j+=3){
  a.fromBufferAttribute(pos,g.index.getX(j)).applyMatrix4(rest)
  b.fromBufferAttribute(pos,g.index.getX(j+1)).applyMatrix4(rest)
  c.fromBufferAttribute(pos,g.index.getX(j+2)).applyMatrix4(rest)
  for(let u=0;u<=8;u++)for(let w=0;w<=8-u;w++){
   v.copy(a).multiplyScalar(u/8).addScaledVector(b,w/8).addScaledVector(c,1-(u+w)/8)
   assert(clearance(v)>0,'claw inside the base or rim')
  }
 }
 assert(worst<.0005&&arm>.01)
 // Boss parts share the skeleton, never the free projectile's transform.
 body.rotation.set(0,0,0);body.position.set(0,0,0)
 animate(5,.016,0,6,0,1.6)
 const projectile=eye.position.clone()
 function snapshot(){
  parent.updateMatrixWorld(true)
  inv.copy(tin.matrixWorld).invert()
  m.multiplyMatrices(inv,hand.matrixWorld)
  assert(m.elements.every((x,j)=>Math.abs(x-rest.elements[j])<1e-6),'boss lost its grip')
  checkForearm()
  assert(eye.position.equals(projectile),'boss moved the projectile')
  const pose=[]
  body.traverseVisible(node=>{
   if(!node.isMesh)return
   assert(node.matrixWorld.elements.every(Number.isFinite))
   pose.push(...node.matrixWorld.elements.map(x=>Math.round(x*1e7)||0))
  })
  return pose
 }
 const plain=snapshot()
 let previous=plain.length
 for(let stage=1;stage<=4;stage++){
  metamorph(stage,5,0,0,0,0,0)
  assert.equal(snapshot().length,previous)
  metamorph(stage,5,1,0,0,0,0)
  const idle=snapshot()
  assert(idle.length>previous)
  previous=idle.length
  for(const beat of [[1,0,0,0],[0,.5,0,0],[0,0,1,0],[0,0,0,1]]){
   metamorph(stage,5,1,...beat)
   assert.notDeepEqual(snapshot(),idle)
  }
  metamorph(stage,5,1,0,0,0,0)
  assert.deepEqual(snapshot(),idle,'accumulated boss pose')
  if(stage===1)continue
  const weapon=['','','iris','claw','reel'][stage]
  for(const expected of weapon==='claw'?[-1,1]:[0]){
   for(const phase of ['wind','strike']){
    const strike=phase==='strike'
    const args=[stage,5,1,strike?0:.7,strike?.6:0,0,0]
    metamorph(...args)
    const plainAttack=snapshot()
    const frame={expected,weapon,phase,success:true,fraction:.6}
    metamorph(...args,frame,8)
    const armed=snapshot()
    assert.equal(armed.length,plainAttack.length+16)
    metamorph(...args,frame,8)
    assert.deepEqual(snapshot(),armed,'attack must be stable when paused')
   }
  }
  metamorph(stage,5,1,0,0,0,0)
  assert.deepEqual(snapshot(),idle,'projectile left behind')
 }
 metamorph(0,5,0,0,0,0,0)
 assert.deepEqual(snapshot(),plain,'residual boss parts in corridor')
 animate(5,0,0,6,1,1.6)
 metamorph(4,5,1,1,0,0,0)
 animate(5,0,0,6,0,1.6)
 assert.deepEqual(snapshot(),plain,'corridor AI failed to clear the boss')
 // Include a close-range death. Even the hanging restraint and blade
 // should clear the floor as the knees fold.
 for(const d of [6,2])for(const mild of [false,true]){
  prefs.mild=mild
  animate(1,0,0,d,0,1.6)
  projectile.copy(eye.position)
  metamorph(4,1,1,0,.5,0,0)
  snapshot()
  metamorph(4,1,1,0,0,0,1)
  snapshot()
  body.traverseVisible(node=>{
   if(!node.isMesh)return
   const pos=node.geometry.attributes.position
   for(let i=0;i<pos.count;i++)assert(v.fromBufferAttribute(pos,i).applyMatrix4(node.matrixWorld).y>-.01,'below floor')
  })
 }
 assert(arm>.01,'boss forearm intersects the tin')
 console.log('PASS · usher grip and four forms',{high,reduced,frames,palmMm:worst*1000,armMm:arm*1000})
}
