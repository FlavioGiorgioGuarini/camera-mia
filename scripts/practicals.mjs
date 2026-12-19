import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {practicalHead} from '../src/lib/practical-head.ts'
import {paintRoom} from '../src/lib/plaster.ts'
import {laminate} from '../src/lib/laminate.ts'

for(const lite of [true,false]){
 const lamp=new T.Group()
 const move=practicalHead(lamp,lite)
 const head=lamp.getObjectByName('Amber uplight')
 const lens=head.getObjectByName('Amber lens')
 const halo=head.getObjectByName('Amber penumbra')
 const sprite=new T.Sprite()
 assert.notEqual(halo.geometry,sprite.geometry,'room light must outlive a chapter release')
 assert.notEqual(halo.geometry.index,sprite.geometry.index)
 assert.notEqual(halo.geometry.attributes.position.data,sprite.geometry.attributes.position.data)
 const stem=lamp.getObjectByName('Flexible lamp neck')
 const wire=stem.geometry.attributes.position
 const bound=new T.Box3()
 const axis=new T.Vector3(),pitch=new T.Vector3(0,1,0)
 let prev=-Infinity,start
 for(let angle=-25;angle<=25;angle++){
  move(1,angle/25)
  lamp.updateMatrixWorld(true)
  axis.copy(pitch).applyQuaternion(head.quaternion)
  assert.ok(axis.x>prev)
  assert.ok(Math.abs(T.MathUtils.radToDeg(Math.atan2(axis.x,axis.y))-angle)<1e-4)
  prev=axis.x
  // Avoid the single shared vertex of every triangle at the lathe pole.
  for(const x of [-.007,-.0001,.0001,.007]){
   const origin=head.localToWorld(new T.Vector3(x,.05,.00001))
   const ray=new T.Raycaster(origin,axis.clone().negate())
   assert.ok(ray.intersectObjects(head.children.filter(x=>x.isMesh))[0]?.object===lens,'unobstructed lens at '+angle)
  }
  // Bottom of the monitor shelf is 27.5 mm above the local origin.
  for(const item of head.children.filter(x=>x.isMesh)){
   assert.ok(bound.setFromObject(item,true).max.y<.0275)
  }
  assert.ok(wire.array.every(Number.isFinite))
  const first=new T.Vector3().fromBufferAttribute(wire,0)
  if(!start)start=first
  assert.ok(start.distanceTo(first)<1e-6,'fixed end of the neck')
 }
 assert.equal(halo.visible,true)
 assert.ok(lens.material.color.r>1)
 move(0,0)
 assert.equal(halo.visible,false)
 assert.ok(lens.material.color.r<.05)
 const levels=new T.Vector3()
 const wall=paintRoom(lite,{value:1},new T.Group(),levels)
 const table=laminate(levels).material
 for(const [surface,name] of [[table,'benchLight'],[wall,'practicals']]){
  const program={...T.ShaderLib.standard,uniforms:{}}
  surface.onBeforeCompile(program)
  assert.equal(program.uniforms[name].value,levels)
 }
}
const hashes=new Set()
for(const time of ['day','night'])for(const layer of ['off','blue','left','centre','right']){
 const photo=readFileSync('dist/art/beam-'+time+'-'+layer+'.webp')
 assert.equal(photo.toString('ascii',8,16),'WEBPVP8 ')
 const size=photo.readUInt32LE(16)
 assert.equal(photo.length,20+size+(size%2))
 assert.equal(photo.readUInt16LE(26),880)
 assert.equal(photo.readUInt16LE(28),550)
 hashes.add(photo.toString('base64'))
}
assert.equal(hashes.size,10)
console.log('PASS studio optics · 51 angles, independent brightness, shared uniforms, 10 metadata-free plates')
