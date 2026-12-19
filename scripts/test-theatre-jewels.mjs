import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreFragments} from '../src/lib/crossing/theatre-fragments.ts'
import {aperture} from '../src/lib/crossing/theatre-portal.ts'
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
  update('montage',(index+.3)*.35,new Set(),0,false)
  assert.deepEqual(items.filter(m=>m.visible).map(m=>m.name),[item.name])
 }
 assert.equal(cuts.size,23)
 const found=new Set([1,4,13,22])
 update('search',1,found,11,true)
 const rest=items.map(m=>m.children[2].quaternion.clone())
 update('search',10,found,11,true)
 assert.equal(items.filter(o=>o.visible).length,19)
 items.forEach((m,i)=>{
  assert(m.visible!==found.has(i+1))
  assert(m.children[2].quaternion.equals(rest[i]))
 })
 console.log('PASS · 23 distinct cuts, winding, frame clearance, montage, saves and reduced motion',{high})
}
