import assert from 'node:assert/strict'
import * as T from 'three'
import {workshop} from '../src/lib/crossing/theatre-ornaments.ts'
import {annexes} from '../src/lib/crossing/theatre-annex.ts'
import {annex,annexHeight,floor,fragments} from '../src/lib/crossing/theatre-map.ts'
import {bay,firstLamp,finish} from '../src/lib/crossing/theatre-patina.ts'

assert.equal(fragments.length,23)
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
for(const high of [false,true]){
 const scene=new T.Scene(),set=workshop(scene,high,'Annex')
 annexes(set,high);set.submit();scene.updateMatrixWorld(true)
 const meshes=set.hall.children.filter(o=>o.isMesh)
 let triangles=0,bytes=0
 const gs=new Set()
 for(const mesh of meshes){
  const g=mesh.geometry
  triangles+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1)
  if(!gs.has(g)){
   bytes+=(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)
   gs.add(g)
  }
  bytes+=(mesh.instanceColor?.array.byteLength??0)+(mesh.instanceMatrix?.array.byteLength??0)
 }
 assert(meshes.length<=12)
 assert(triangles<=(high?48052:28722)+1100)
 assert(bytes<=(high?2838892:1973928)+44000)
 const office=scene.getObjectByName('IX · Direzione musicale')
 // Each bound volume is emitted once, in shelf order. Probe the actual
 // vertices in local coordinates including the right-angle corner joint.
 const {position,pigment}=office.geometry.attributes
 const volumes=[],posts=[]
 const bounds=(i,count)=>new T.Box3().setFromArray(position.array.subarray(i*3,(i+count)*3))
 const count=2*6*(13+18)
 let vertices=0
 for(let i=0;i<position.count;i++)if(pigment.getW(i)===finish.book)vertices++
 const stride=vertices/count
 assert(Number.isInteger(stride)&&stride>0)
 for(let i=0;i<position.count;i++){
  if(pigment.getW(i)===finish.book){
   volumes.push(bounds(i,stride));i+=stride-1
  }else if(pigment.getW(i)===finish.walnut&&i+24<=position.count){
   const box=bounds(i,24),size=box.getSize(new T.Vector3())
   if(Math.abs(size.y-2.514)<1e-5&&Math.abs(size.x-.103)<1e-5){posts.push(box);i+=23}
  }
 }
 assert.equal(posts.length,6)
 assert.equal(volumes.length,count)
 const collisions=volumes.filter((v,i)=>posts.some(p=>v.intersectsBox(p))
   ||volumes.some((b,j)=>j<i&&v.intersectsBox(b)))
 console.log('library',{volumes:volumes.length,collisions:collisions.length,stride})
 assert.equal(collisions.length,0)
 for(const v of volumes){
  const y=v.min.y-.162,dy=y-.402*Math.round(y/.402)
  assert(Math.min(Math.abs(dy-.023),Math.abs(dy-.0235))<1e-6,'binding is not resting on shelf')
  assert(v.max.y-v.min.y<.355)
 }
 // The curved score is joined edge-to-edge to the gilded leaves. The
 // underside of the page block must touch the book cover.
 const key=i=>[position.getX(i),position.getY(i),position.getZ(i)].join(',')
 const surface=new Set(),edge=new Set()
 let feet=0
 for(let i=0;i<position.count;i++){
  if(pigment.getW(i)===finish.score){
   const uv=office.geometry.attributes.uv
   if([0,1].includes(uv.getX(i))||[0,1].includes(uv.getY(i)))surface.add(key(i))
  }
  if(pigment.getW(i)===finish.leaves){
   if(office.geometry.attributes.uv.getY(i))edge.add(key(i))
   else{assert(Math.abs(position.getY(i)-.893)<1e-6);feet++}
  }
 }
 assert(feet>50)
 assert.deepEqual(edge,surface)
 const vault=scene.getObjectByName('IX · Cripta delle risonanze')
 assert.equal(office.material,vault.material)
 const solid=meshes.filter(o=>!o.material.transparent)
 let samples=0,clearance=Infinity,minGap=Infinity,maxGap=0
 for(const sign of [-1,1]){
  for(let i=0;i<32;i++)for(const z of [-1.12,.19,1.12]){
   const x=sign*(annex.door+(i+.5)*(annex.landing-annex.door)/32),y=annexHeight(x)
   assert.equal(floor(x,z,y),y)
   ray.set(new T.Vector3(x,y+.05,z),down);ray.far=.077
   const hits=ray.intersectObjects(solid,false)
   assert(hits.length)
   const top=hits[0].point.y-y
   assert(Math.abs(top-(z===.19?.0015:-.009))<1e-5)
   if(z===.19){
    const deck=hits.find(h=>h.object.isInstancedMesh)
    const gap=deck.distance-hits[0].distance
    minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap)
   }
   ray.set(new T.Vector3(x,y+.1,z),up);ray.far=3
   const [ceiling]=ray.intersectObjects(solid,false)
   assert(ceiling)
   clearance=Math.min(clearance,ceiling.point.y-y)
   samples++
  }
  for(const z of [firstLamp,firstLamp+2*bay])for(const side of [-1,1]){
   const x=sign*z
   ray.set(new T.Vector3(x,annexHeight(x)+1.407,side*1.436),up)
   ray.far=.04
   assert(ray.intersectObjects(solid,false).length>0,'missing sconce elbow')
  }
 }
 assert(clearance>2.11&&minGap>.0104&&maxGap<.0106)
 function local(mesh,x,y,z,dx,dy,dz,d){
  ray.set(new T.Vector3(x,y,z).applyMatrix4(mesh.matrixWorld),new T.Vector3(dx,dy,dz).transformDirection(mesh.matrixWorld))
  ray.far=d
  return ray.intersectObject(mesh,false)
 }
 // Both lamp mounts cross the inner face of the office wall.
 for(const s of [-1,1]){
  const mount=local(office,s*1.086,1.547,20.86,0,0,-1,.064)
  assert(mount.length>=2)
  assert(Math.abs(mount[1].distance-mount[0].distance-.010)<1e-5)
  for(let i=0;i<9;i++){
   const z=annex.landing+.363+i*.267
   const foot=local(vault,s*2.7,.215,z,s,0,0,.4)[0]
   const chest=local(vault,s*2.7,.102,z,s,0,0,.4)[0]
   const tube=local(vault,s*2.7,.76,z,s,0,0,.4)[0]
   assert(foot.distance>.18&&foot.distance<.20)
   assert(chest.distance<.09&&tube.distance>.13&&tube.distance<.15)
   // No overlap between the last pipe cuff and the corner pier.
   assert(z+.213*.55<20.37-.522/2)
  }
 }
 console.log(high?'high':'lite',{meshes:meshes.length,triangles,bytes,samples,clearance,minGap,maxGap})
}
console.log('PASS · annex inclines, lamp brackets, pipe banks, thresholds and budgets')
