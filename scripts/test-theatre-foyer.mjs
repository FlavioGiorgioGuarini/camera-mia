import assert from 'node:assert/strict'
import * as T from 'three'
import {foyer} from '../src/lib/crossing/theatre-foyer.ts'
import {floor,fragments} from '../src/lib/crossing/theatre-map.ts'

assert.equal(fragments.length,23)
for(const {x,y,z} of fragments)assert.equal(floor(x,z,y),y)
for(const high of [false,true]){
 const scene=new T.Scene()
 foyer(scene,high)
 scene.updateMatrixWorld(true)
 const list=scene.getObjectByName('IX · Foyer').children.filter(o=>o.isInstancedMesh)
 const plaster=list.find(o=>o.geometry.type==='BoxGeometry'&&!o.material.metalness)
 const brass=list.find(o=>o.geometry.type==='BoxGeometry'&&o.material.metalness===.48)
 const stems=list.find(o=>o.geometry.type==='LatheGeometry')
 const ray=new T.Raycaster(),p=new T.Vector3(),v=new T.Vector3(),size=new T.Vector3(),m=new T.Matrix4()
 const near=(a,b)=>Math.abs(a-b)<.00001
 let supported=0,sockets=0,bars=0,bases=0,washes=0

 // Probe the slab from above for every baluster on the two side returns.
 // A horizontal rail by itself cannot support the landing.
 for(let i=0;i<stems.count;i++){
  stems.getMatrixAt(i,m)
  p.setFromMatrixPosition(m)
  if(p.z<25.81)continue
  ray.set(p.setY(3.21),v.set(0,-1,0))
  const slab=ray.intersectObject(plaster,false).find(h=>near(h.point.y,3))
  assert(slab,'unsupported loggia at '+p.toArray())
  plaster.getMatrixAt(slab.instanceId,m)
  size.setFromMatrixScale(m)
  assert(size.x>.81&&size.z>5.2)
  supported++
 }
 assert.equal(supported,52)
 for(const obj of list)for(let i=0;i<obj.count;i++){
  obj.getMatrixAt(i,m)
  p.setFromMatrixPosition(m);size.setFromMatrixScale(m)
  assert(Math.abs(p.x)<10.3,'misplaced foyer instance')
  if(obj===plaster&&near(p.z,30.794)&&p.y<.3){
   assert(near(p.y-size.y/2,0),'floating plinth')
   bases++
  }
  if(obj.material.blending===T.AdditiveBlending&&p.z>30.8)washes++
  if(obj.geometry.type!=='CylinderGeometry'||obj.material.metalness!==.48)continue
  if(near(p.z,30.726)&&near(size.y,.23)){
   // Cross sections every 5 mm from socket centre to the masonry face.
   // Include the arm and escutcheon, but ignore all decorative planes.
   const fittings=list.filter(o=>o.material.metalness===.48)
   ray.far=.29
   for(let j=0;j<=55;j++){
    ray.set(v.set(p.x-.15,p.y-.036,30.726+j*.005),new T.Vector3(1,0,0))
    assert(ray.intersectObjects(fittings,false).length,'gap in lamp support at '+ray.ray.origin.toArray())
   }
   ray.far=Infinity
   sockets++
  }
  if(near(p.z,30.835)&&near(size.x,.037)){
   for(const sign of [-1,1]){
    ray.set(v.set(p.x,p.y+sign*size.y/2,30.5),new T.Vector3(0,0,1))
    const [rim]=ray.intersectObject(brass,false)
    assert(rim&&rim.point.z<=p.z,'unseated ticket grille')
   }
   bars++
  }
 }
 assert.equal(bars,13)
 assert.equal(sockets,4)
 assert.equal(bases,4)
 assert.equal(washes,high?5:0)

 // Door clearance and the headroom above the two entrance fragments.
 for(const x of [-1,0,1]){
  ray.set(p.set(x,1.64,28),v.set(0,0,1));ray.far=4
  assert.equal(ray.intersectObjects(list,false).length,0)
 }
 for(const {x,z} of fragments.slice(0,2)){
  ray.set(p.set(x,.03,z),v.set(0,1,0));ray.far=2.1
  assert.equal(ray.intersectObjects(list,false).length,0)
 }
 const marble=list.find(o=>o.material.roughness===.285).material
 const shader={...T.ShaderLib.standard}
 marble.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('float contact='))
 assert.equal(shader.fragmentShader.includes('vec2 candle='),high)
 const triangles=list.reduce((sum,o)=>sum+o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)
 assert(list.length<=(high?24:22))
 // Allow up to one percent above the original foyer geometry.
 assert(triangles<=(high?150574:74206)*1.01)
 console.log('PASS · foyer supports, ticket window, lamps, threshold and 23 fragments',
  {high,supported,sockets,bases,bars,washes,batches:list.length,triangles})
}
