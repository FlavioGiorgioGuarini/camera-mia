import {strict as assert} from 'node:assert'
import * as T from 'three'
import {fairyLights,plasterZ,strand,wirePickLayer} from '../src/lib/fairy-lights.ts'
import {threadNames} from '../src/lib/light-mix.ts'
import {composition} from '../src/lib/framing.ts'

const {pins,stations,lamps}=strand()
assert.equal(pins.length,8)
assert.equal(lamps.length,68)
for(const pin of pins)assert(stations.includes(pin))
for(const {point,tangent} of lamps){
 assert(point.z>plasterZ+.005&&point.z<plasterZ+.021)
 assert(Math.abs(tangent.length()-1)<1e-6)
}
for(const code of 'it en es fr ja uk ru pl pt-BR ar he zh-Hans ko sw'.split(' '))assert(threadNames[code])
for(const lite of [true,false]){
 const result=fairyLights(new T.Group(),lite,false)
 const {wire,update}=result
 wire.updateMatrixWorld(true)
 const spill=wire.getObjectByName('Fairy light spill')
 const touch=wire.getObjectByName('String touch area')
 const lenses=wire.getObjectByName('LED lenses')
 const shell=wire.getObjectByName('Twin lead and sockets')
 assert(touch.layers.isEnabled(wirePickLayer)&&!touch.layers.isEnabled(0)&&!touch.layers.isEnabled(1))
 const ray=new T.Raycaster()
 ray.layers.enable(wirePickLayer)
 const front=new T.Vector3(0,0,1)
 for(const {point} of lamps){
  ray.set(point.clone().addScaledVector(front,.25),new T.Vector3(0,0,-1))
  assert(ray.intersectObject(touch).length,'tap over a bulb')
 }
 const physical=wire.children.filter(m=>m.isMesh&&m!==touch&&m!==spill)
 assert(wire.getObjectByName('Dimmer anchor').position.distanceTo(lamps[45].point)<.01)
 assert.equal(physical.length,3)
 for(const item of physical){
  const pos=item.geometry.attributes.position
  assert(pos.array.every(Number.isFinite))
  item.geometry.computeBoundingBox()
  assert(item.geometry.boundingBox.min.z>=plasterZ-1e-6,'behind plaster')
  assert(item.geometry.boundingBox.max.z<-.367,'crossing rear of speakers')
 }
 for(const [w,h] of [[390,844],[1440,900]]){
  const [x,y,z]=composition(w,h).mount
  const volume=new T.Box3().setFromCenterAndSize(new T.Vector3(z,y,1.55-x-.022),new T.Vector3(.769,.413,.104))
  let clearance=2
  for(const item of physical){
   const f=item.geometry.attributes.position,p=new T.Vector3()
   // Triangles spanning more than one vertex are bounded by their full box.
   const indices=item.geometry.index.array,tri=new T.Box3()
   for(let i=0;i<indices.length;i+=3){
    tri.makeEmpty()
    for(let k=0;k<3;k++){
     p.fromBufferAttribute(f,indices[i+k])
     tri.expandByPoint(p);clearance=Math.min(clearance,volume.distanceToPoint(p))
    }
    assert(!tri.intersectsBox(volume),'intersects the sign')
   }
  }
  assert(clearance>.03)
  console.log(w,h,lite?'light':'fine','nearest vertex to sign (mm)',(clearance*1000).toFixed(1))
 }
 update(.016,0,false)
 assert(!spill.visible&&lenses.material.emissiveIntensity===0&&shell.visible&&lenses.visible)
 update(.016,.76,true)
 assert(spill.visible&&spill.material.uniforms.cursor.value<0)
 assert(lenses.material.emissiveIntensity>4)
 for(let i=0;i<144;i++)update(1/60,.76,false)
 assert.equal(spill.material.uniforms.cursor.value,2)
 const still=fairyLights(new T.Group(),lite,true)
 still.update(.016,1,true)
 assert.equal(still.wire.getObjectByName('Fairy light spill').material.uniforms.cursor.value,2)
 console.log('String lights',lite?'light':'fine',physical.reduce((n,m)=>n+m.geometry.index.count/3,0)+spill.geometry.index.count/3,'visible triangles')
}
console.log('PASS · all lamps pickable, both wall mounts, reduced motion and hardware at zero brightness')
