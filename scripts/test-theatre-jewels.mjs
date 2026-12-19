import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreFragments} from '../src/lib/crossing/theatre-fragments.ts'
import {aperture} from '../src/lib/crossing/theatre-portal.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {theatreHall} from '../src/lib/crossing/theatre-hall.ts'
import {foyer} from '../src/lib/crossing/theatre-foyer.ts'
import texts from '../src/lib/crossing/theatre-text.json' with {type:'json'}

assert.equal(aperture('incident',0),0)
assert.equal(aperture('incident',1),1)
for(const phase of ['montage','search','lost'])assert.equal(aperture(phase,0),1)
assert.equal(aperture('resolve',0),1)
assert.equal(aperture('resolve',4),0)
for(const phase of ['concert','won','tour'])assert.equal(aperture(phase,0),0)
for(const high of [false,true]){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera()
 scene.add(camera)
 const update=theatreFragments(scene,high,texts.it,'it')
 const items=scene.children.slice(1)
 assert.equal(items.length,23)
 const cuts=new Set(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3()
 for(const [index,item] of items.entries()){
  const gem=item.children[2],p=gem.geometry.attributes.position
  cuts.add(p.array.toString())
  for(let i=0;i<p.count;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
   n.crossVectors(b.sub(a),c.sub(a))
   assert(n.dot(a)>0,'outward facets '+index)
   assert(a.length()*1.25<.082,'frame clearance')
  }
  update('montage',(index+.3)*.35,new Set(),false)
  assert.deepEqual(items.filter(m=>m.visible).map(m=>m.name),[item.name])
 }
 assert.equal(cuts.size,23)
 const [frame,,stone]=items[0].children
 assert(frame.geometry.index.count/3<=(high?2500:1500))
 for(const item of items){
  assert.equal(item.children.length,3)
  assert.equal(item.children[0].geometry,frame.geometry)
  assert.equal(item.children[2].material,stone.material)
  for(const side of [-1,1]){
   let last
   for(const dist of [2.91,2.9,1.49,1.47,.19,.17]){
    camera.position.copy(item.position).add(a.set(.6*dist,.5,side*.8*dist))
    update('search',1,new Set(),true)
    if(dist<=1.49){
     const normal=b.set(0,0,1).applyQuaternion(item.quaternion)
     assert(normal.dot(a.normalize())>.9999,item.name+' faces the reader')
    }
    if(last&&last.dist-dist<.03){
     assert(item.quaternion.angleTo(last.q)<.04,item.name+' turn')
     assert(Math.abs(item.children[2].scale.x-last.size)<.002,item.name+' focus')
    }
    last={dist,q:item.quaternion.clone(),size:item.children[2].scale.x}
   }
  }
 }
 const found=new Set([1,4,13,22])
 update('search',1,found,true)
 const rest=items.map(m=>m.children[2].quaternion.clone())
 update('search',10,found,true)
 assert.equal(items.filter(o=>o.visible).length,19)
 items.forEach((m,i)=>{
  assert(m.visible!==found.has(i+1))
  assert(m.children[2].quaternion.equals(rest[i]))
 })
 console.log('PASS · 23 distinct cuts, winding, frame clearance, montage, saves and reduced motion',{high})
}

// Keep the plaque and gem readable even after rotating from a wide viewport.
// Check the masonry too. A larger setback alone puts shot 1 behind the grille.
const hall=new T.Scene(),camera=new T.PerspectiveCamera()
hall.add(camera)
theatreHall(hall,false)(0,.84,1,1)
foyer(hall,false)
hall.updateMatrixWorld(true)
const solid=[]
hall.traverse(o=>{if(o.isMesh&&!o.material.transparent)solid.push(o)})
const show=theatreFragments(hall,false,texts.it,'it')
const panels=hall.children.filter(o=>o.name.startsWith('IX /'))
const ray=new T.Raycaster(),aim=new T.Vector3(),found=new Set()
let rays=0,edge=0
for(const reduced of [false,true])for(const [aspect,fov] of [[320/926,68],[390/844,79],[16/9,68]]){
 camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix()
 let previous,frames=0
 for(let i=0;i<23;i++)for(const f of [.01,.5,.99]){
  const t=(i+f)*.35
  theatreCamera({camera,reduced},'montage',t)
  show('montage',t,found,reduced)
  const item=panels.find(o=>o.visible)
  item.updateMatrixWorld(true);camera.updateMatrixWorld()
  if(reduced){
   if(!previous||!camera.matrixWorld.equals(previous))frames++
   previous=camera.matrixWorld.clone()
  }
  for(const [x,y] of [[-.372,-.25],[.372,-.25],[-.372,.25],[.372,.25],[0,.44],[0,0]]){
   const local=new T.Vector3(x,y,0).applyMatrix4(item.matrixWorld)
   const q=local.clone().project(camera)
   edge=Math.max(edge,Math.abs(q.x),Math.abs(q.y))
   assert(q.z<1&&q.z>0&&edge<.9)
   if(aspect===390/844)continue
   aim.subVectors(local,camera.position)
   ray.far=aim.length()-.05;ray.set(camera.position,aim.normalize())
   assert.equal(ray.intersectObjects(solid,false).length,0,item.name+' at '+t)
   rays++
  }
 }
 if(reduced)assert.equal(frames,4)
}
console.log('PASS · 23 plaques and four held shots, clear masonry',{rays,edge})
