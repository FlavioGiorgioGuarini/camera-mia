import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {Ground,navigator,verge,trunkRadius,follow,parkedX,carAngle} from '../src/lib/crossing/forest-space.ts'
import {roots} from '../src/lib/crossing/forest-grip.ts'
import {roofSite} from '../src/lib/crossing/forest-roof.ts'

const base=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(base.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {woodland,places,car}=await import('../src/lib/crossing/forest-land.ts').finally(()=>hooks.deregister())

// Use the production placement seed and the actual rendered matrices. Only
// painting the static canvases is skipped in Node.
function generate(high){
 const save=globalThis.document
 const ctx=new Proxy({},{get:(target,name)=>target[name]??(()=>({addColorStop(){}}))})
 globalThis.document={createElement(type){
  assert.equal(type,'canvas')
  return {getContext:()=>ctx}
 }}
 try{
  const root=new T.Group(),pine=new T.MeshStandardMaterial(),steel=new T.MeshStandardMaterial()
  const field=woodland(root,high,new T.Texture(),{pine,steel,earth:new T.MeshStandardMaterial()})
  return {root,field,pine,steel}
 }finally{globalThis.document=save}
}

for(const high of [false,true]){
 const {root,field,pine,steel}=generate(high)
 let samples=0,trees=0,plates=0
 const v=new T.Vector3(),m=new T.Matrix4(),mid=new T.Vector3(),meshCuts=[]
 root.traverse(obj=>{
  if(!obj.isInstancedMesh)return
  if(obj.material===steel){
   plates+=obj.count
   for(let j=0;j<obj.count;j++){
    obj.getMatrixAt(j,m)
    const b=obj.geometry.boundingBox??(obj.geometry.computeBoundingBox(),obj.geometry.boundingBox)
    meshCuts.push(b.clone().applyMatrix4(m))
   }
  }
  if(obj.material!==pine&&obj.material.customProgramCacheKey()!=='grove-bark')return
  const p=obj.geometry.attributes.position
  for(let i=0;i<obj.count;i++){
   obj.getMatrixAt(i,m)
   mid.setFromMatrixPosition(m)
   if(Math.abs(mid.x)>51||Math.abs(mid.z)>53)continue
   trees++
   const ground=field.floor(mid.x,mid.z)
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(m)
    if(v.y-ground>2.32||v.y-ground< -1.05)continue
    assert(!field.open(v.x,v.z,0),'unprotected bark')
    samples++
   }
  }
 })
 assert(plates>200&&trees>120&&samples>1200)
 for(const [x,z] of places.slice(0,7)){
  assert(field.open(x,z+1.16))
  assert(field.clear(x,z+1.16,x,z))
 }
 for(const [x,z,X,Z] of [[0,51,0,38],[0,38,-25,31],[0,0,-20,-34],[-20,-34,-3,-48.3]]){
  assert(field.clear(x,z,X,Z))
  const ray=new T.Line3(new T.Vector3(x,1.64,z),new T.Vector3(X,1.64,Z))
  for(let j=0;j<=300;j++){
   ray.at(j/300,v)
   assert(!meshCuts.some(b=>b.distanceToPoint(v)<.35),'bracing across a page approach')
  }
 }
 assert.deepEqual(places.map((_,i)=>!!roofSite(i)),[false,false,true,true,false,false,false,false])
 assert.equal(field.roofs.breakAt(6),false)
 for(const i of [2,3]){
  const {x,z,y}=roofSite(i)
  assert.deepEqual([x,z],[...places[i]])
  assert(field.open(x,z))
  assert(!field.open(x,z,trunkRadius(3),true))
  const ray=new T.Raycaster(new T.Vector3(x,1.6,z),new T.Vector3(0,1,0),0,y)
  const overhead=()=>ray.intersectObjects(root.children.filter(o=>o.visible&&o.isMesh&&!o.isInstancedMesh),false)
  assert(overhead().length,'missing roof before impact')
  const reach=field.limbs()({x,z},10)
  assert.equal(reach(1,0,.1),0)
  if(high)field.roofs.restore(1<<i)
  else assert(field.roofs.breakAt(i))
  if(i===2)assert(!field.open(...places[3],.1,true),'only the struck roof can open')
  assert.equal(field.roofs.breakAt(i),false,'a roof can only collapse once')
  const rubble=root.children.find(o=>o.name.startsWith(i===2?'Granaio':'Ricovero')&&o.isInstancedMesh)
  assert(rubble.visible)
  rubble.getMatrixAt(0,m)
  assert.equal(m.elements[13]>1,!high,'restored roofs skip falling debris')
  for(let f=0;f<60;f++)field.roofs.update(1/30)
  rubble.getMatrixAt(0,m)
  assert(m.elements[13]<.3,'debris settles')
  assert.equal(reach(1,0,.1),1)
  assert(reach(4,0,.1)<.6,'remaining eaves constrain the arms')
  assert(field.open(x,z,1.75,true))
  assert(!field.clear(x,z,x,z+3,.1,true))
  assert(field.clear(x,z,x,z+3))
  for(let k=0;k<24;k++){
   const angle=Math.PI*k/12
   ray.ray.origin.set(x+1.75*Math.cos(angle),1.6,z+1.75*Math.sin(angle))
   assert.equal(overhead().length,0,'intact polygons across the opening')
  }
  ray.ray.origin.set(x+4,1.6,z)
  assert(overhead().length,'missing eaves after impact')
 }
 assert(!field.open(...car))
 assert(!field.open(-22,-39.15))
 const route=navigator(field)
 for(const [X,Z] of places.slice(0,7)){
  let x=0,z=51
  for(let i=0;i<36;i++){
   const point=route(x,z,X,Z)
   assert(field.clear(x,z,...point))
   ;[x,z]=point
   if(x===X&&z===Z)break
  }
  assert.deepEqual([x,z],[X,Z])
 }
 console.log('Forest',high?'fine':'lite',{plates,trees,samples})
}
const o=new Ground()
o.rect(0,0,0,0,.05)
assert(!o.clear(-2,0,2,0,.001))
assert(o.clear(-2,.07,2,.07,.001))
assert(!o.clear(0,5,0,70))
const end=-132,road=verge(end)
assert(road.clear(-1.94,end-1.6,0,end-13))
assert(!road.open(parkedX+2.17*Math.sin(carAngle),end+2.17*Math.cos(carAngle)))
assert(!road.clear(0,end+9,0,end-10))
for(const fps of [30,60,120]){
 const actor=new T.Group(),p=actor.position
 p.set(0,0,end+13)
 const track=follow(road),feet=roots()
 const h=10,pad=trunkRadius(h)
 let lateral=0
 for(let i=0;i<fps*10;i++){
  const a=p.clone(),moving=track.step(p,h,0,end-13,5/fps,i/fps,i===0)
  assert(road.clear(a.x,a.z,p.x,p.z,pad,true))
  assert(a.distanceTo(p)<5/fps+.00001)
  lateral=Math.max(lateral,Math.abs(p.x))
  const limit=track.reach(p,h)
  actor.rotation.y+=1/fps
  for(const foot of feet(actor,1/fps,h,moving,()=>0,true,limit)){
   const v=foot.clone().multiplyScalar(h).applyQuaternion(actor.quaternion).add(p)
   assert(road.open(v.x,v.z,.35,true),JSON.stringify({fps,i,x:p.x,z:p.z,v}))
  }
  if(p.z<=end-12)break
 }
 assert(p.z<=end-12&&lateral>2.5)
}
console.log('Route, overhangs, angled vehicle and articulated feet at 30/60/120 Hz OK')
