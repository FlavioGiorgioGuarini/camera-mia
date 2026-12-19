// Actual room geometry and raycasts, without a renderer or a DOM.
import assert from 'node:assert/strict'
import * as T from 'three'
import {profiles} from '../src/lib/profiles.ts'
import {roomROLI} from '../src/lib/room-roli.ts'

const near=(a,b)=>assert(Math.abs(a-b)<.001,a+' vs '+b+' mm')
for(const lite of [false,true]){
 let total=0
 const materials=new Set()
 for(const id of ['m','rise']){
  const mini=id==='m',p=profiles[id],root=roomROLI(id,lite)
  const box=new T.Box3().setFromObject(root,true)
  const size=box.getSize(new T.Vector3()).multiplyScalar(1000)
  near(size.x,p.widthMM);near(size.y,p.heightMM);near(size.z,p.depthMM)
  near(box.min.y*1000,0)
  near((box.min.x+box.max.x)*1000,0);near((box.min.z+box.max.z)*1000,0)
  let draws=0,triangles=0
  root.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   assert(!m.castShadow&&m.visible&&!Array.isArray(m.material)&&m.material.vertexColors)
   assert(!materials.has(m.material))
   materials.add(m.material)
   assert.equal(g.groups.length,0)
   draws++
   triangles+=g.index.count/3
   const {position,normal,color}=g.attributes
   assert.equal(color.count,position.count)
   const n=new T.Vector3()
   for(let i=0;i<position.count;i++){
    assert(Math.abs(n.fromBufferAttribute(normal,i).length()-1)<1e-5)
    assert(Number.isFinite(n.fromBufferAttribute(color,i).length()))
   }
  })
  assert.equal(draws,2)
  total+=triangles
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  function pick(x,z){
   ray.ray.origin.set(x*.001,1,z*.001)
   const hit=ray.intersectObject(root,true)[0]
   assert(hit&&hit.object.parent===root,id+' miss at '+[x,z])
   return hit
  }
  const height=(x,z)=>pick(x,z).point.y*1000
  const bright=(x,z)=>{
   const hit=pick(x,z)
   const c=hit.object.geometry.attributes.color
   assert(c.getY(hit.face.a)>.25,id+' missing guide at '+[x,z])
  }
  const sx=mini?0:36.2,sz=mini?0:-2.6,sw=mini?281.1:705.9,sd=mini?138:164
  const base=mini?19.8:17.1,relief=mini?4.9:5.55
  let white=0,black=0
  for(let i=0;i<p.keyCount;i++){
   const raised=[1,3,6,8,10].includes(i%12)
   const x=sx+sw*((white+(raised?0:.5)+(mini?0:.5))/(mini?14:30)-.5)
   if(raised){
    black++
    near(height(x,sz-.15*sd),p.heightMM)
    bright(x,sz-.15*sd)
    near(height(x,sz+.16*sd),base)
   }else{
    white++
    near(height(x,sz),base+relief*.45)
    if(!mini)near(height(x,sz+.173*sd),base+relief*.45+.31)
   }
  }
  if(mini){
   for(const s of [-1,1])bright(s*130.5,-59.1)
  }else{
   assert(height(sx-sw/2,sz)<base+.01&&height(sx+sw/2,sz)<base+.01)
   for(const x of [-386,-362.5,-339])bright(x,-27)
   bright(-362.5,32)
  }
  console.log(id,lite?'lite':'full',size.toArray().map(Math.round).join('×'),'mm',
   white+' naturals',black+' sharps',draws+' draws',triangles+' triangles')
  root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
 }
 assert(total<=(lite?5000:10000))
 console.log('PASS · room ROLI',total,'triangles')
}
