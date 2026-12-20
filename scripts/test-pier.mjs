import assert from 'node:assert/strict'
import * as T from 'three'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const hook=registerHooks({resolve(name,context,next){
 if(name==='./catalog')return {url:'data:text/javascript,export const base=""',shortCircuit:true}
 return next(/^\.\/[a-z-]+$/.test(name)?name+'.ts':name,context)
}})
globalThis.innerHeight=640
GLTFLoader.prototype.loadAsync=async()=>{throw Error('offline')}
const {tackle}=await import('../src/lib/angling.ts')
const {horizon,waterline,tide}=await import('../src/lib/horizon.ts')
const {contact,extraction}=await import('../src/lib/sea-spray.ts')
const V=(...xyz)=>new T.Vector3(...xyz)
function fixture(lite,reduced=false){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(61,1.66,.01,500),frame=new T.Group(),exterior=new T.Group()
 frame.add(exterior)
 scene.add(frame)
 eye.position.set(0,.059,-1.495)
 eye.rotation.set(-.35,0,0,'YXZ')
 const ocean=horizon(exterior,lite,new T.Texture()),rig=tackle(scene,eye,frame,reduced)
 const water=exterior.children[1],base=scene.children[1],line=base.children.find(o=>o.isLine),bob=base.children[1]
 const read=()=>V().fromBufferAttribute(line.geometry.attributes.position,line.geometry.attributes.position.count-1)
 return {scene,eye,frame,rig,ocean,water,base,line,bob,read}
}
const {spinning}=await import('../src/lib/spinning.ts')
const {names,fishId,emptyHook}=await import('../src/lib/landing.ts')
const {bite,words}=await import('../src/lib/bite.ts')
assert.equal(Object.keys(words).length,14)
for(const labels of Object.values(words))assert.equal(labels.length,7)
for(const [assist,frames,result] of [[false,8,'early'],[false,36,'hit'],[false,51,'late'],[true,51,'hit']]){
 const attempt=bite(assist)
 for(let i=0;i<frames;i++)attempt.step(.05)
 const at=attempt.position
 attempt.step(0)
 assert.equal(at,attempt.position)
 assert.equal(at>=attempt.start&&at<=attempt.stop,result==='hit')
 attempt.pull();attempt.step(1);attempt.pull()
 assert.equal(attempt.result,result)
 assert.equal(at,attempt.position)
}
const lost=bite(false)
for(const hz of [18,30,60,90,120,144])for(const assist of [true,false]){
 const close=assist?4.05:2.45
 for(const [seconds,expected] of [[1.599,'early'],[1.6,'hit'],[close,'hit'],[close+.001,'late']]){
  const cast=bite(assist)
  const frames=Math.floor(seconds*hz)
  for(let i=0;i<frames;i++)cast.step(1/hz)
  cast.step(seconds-frames/hz)
  const pos=cast.position
  cast.step(0)
  assert.equal(pos>=cast.start&&pos<=cast.stop,expected==='hit')
  cast.pull();cast.step(1);cast.pull()
  assert.equal(cast.result,expected)
 }
}
for(let i=0;i<100;i++)lost.step(.05)
assert.equal(lost.result,'late')
assert(fishId>=names.length&&emptyHook>fishId)
const {floatWake}=await import('../src/lib/horizon.ts')
for(const reduced of [true,false]){
 const {frame,base,rig}=fixture(true,reduced)
 rig.target();rig.paint(3.45,fishId,0,1)
 const bream=base.getObjectByName('silver-bream'),tail=bream.children[0]
 assert(bream.visible)
 frame.userData.seaTime=.1;rig.paint(3.45,fishId,0,1)
 assert.equal(tail.rotation.x===0,reduced)
 rig.target();rig.paint(extraction+.35,emptyHook,0,1)
 assert(!bream.visible&&base.getObjectByName('empty-hook').visible)
 assert.equal(floatWake(frame).w>0,!reduced)
}
console.log('PASS · 14 languages, early, hit, late, timeout, assist, duplicate pull, fish, hook, ripple')
assert.equal(names.length,6)
assert.equal(contact,1.12)
assert.equal(extraction,1.96)
assert.equal((await import('../src/lib/angling.ts')).duration,3.45)
for(const lite of [true,false]){
 const {frame,rig,line,read,eye,water,bob,base}=fixture(lite)
 const rod=base.children[0],low=rod.children[0],crank=low.children.at(-1),bail=low.children[0]
 const p=water.geometry.attributes.position,geo=water.geometry.clone(),d=geo.attributes.position
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
 let max=0,prior=0,lift=0
 const ray=new T.Raycaster(V(),V(0,-1,0))
 for(let i=0;i<60;i++){
  const t=1+1.3719*i
  for(let j=0;j<p.count;j++)d.setY(j,waterline(p.getX(j),p.getZ(j),t))
  const yaw=.62*Math.sin(i*.437)
  eye.rotation.y=yaw;eye.position.x=-.42*Math.sin(yaw)
  frame.userData.seaTime=t-1/30
  rig.target();rig.paint(contact,0,0,1,1/30)
  ray.ray.origin.set(bob.position.x,2,bob.position.z)
  const [hit]=ray.intersectObject(mesh)
  max=Math.max(max,Math.abs(bob.position.y-tide-.014-hit.point.y))
  prior=Math.max(prior,Math.abs(waterline(bob.position.x,bob.position.z,t-1/30)-hit.point.y))
  assert(read().distanceTo(bob.localToWorld(V(0,.176,0)))<1e-6)
 }
 assert(prior>.01&&max<1e-6)
 assert.equal(line.geometry.drawRange.count,38)
 // Same draw from the spool to the 5 guide centres, then out to the float.
 const rodLocal=rod.matrixWorld.clone().invert()
 for(const [j,u] of [0,.3,.56,.78,1].entries()){
  const point=V().fromBufferAttribute(line.geometry.attributes.position,j+1).applyMatrix4(rodLocal)
  assert(point.distanceTo(V(0,-2*(.016-.009*u),-.236-u*.572))<1e-6)
 }
 for(let i=0;i<6;i++){
  rig.paint(.79,i,0,1)
  assert(Math.abs(crank.rotation.x)<1e-9,'crank turned while casting')
  rig.paint(extraction,i,0,1)
  const a=read()
  rig.paint(extraction+1e-6,i,0,1)
  lift=Math.max(lift,read().distanceTo(a))
  assert(read().distanceTo(bob.localToWorld(V(0,.176,0)))<1e-6)
  rig.paint(extraction+.13,i,0,1)
  assert(read().distanceTo(bob.localToWorld(V(0,.176,0)))<1e-6)
  assert(crank.rotation.x<0&&Math.abs(bail.rotation.z+3.3*crank.rotation.x)<1e-6)
  rig.paint(3.45,i,0,1)
  assert(!bob.visible&&base.getObjectByName(names[i]).visible)
  assert.equal(names.filter(n=>base.getObjectByName(n)?.visible).length,1)
 }
 assert(lift<1e-6)
 const parked=bail.quaternion.clone()
 rig.hide();rig.paint(0,-1,0,1)
 assert(bail.quaternion.angleTo(parked)<1e-6,'index jumped on balcony return')
 rig.target();rig.paint(.35,0,0,1)
 assert(bail.quaternion.angleTo(parked)<1e-6,'index jumped between casts')
 rig.hide()
 assert(!base.visible)
 console.log('PASS · float and leader',{lite,prior,max,lift})
}
const calm=fixture(true,true)
calm.rig.target()
calm.rig.paint(3.45,0,0,1)
assert(!calm.bob.visible&&!calm.base.getObjectByName('Float spray'))
assert(calm.base.children[0].children[0].children.at(-1).rotation.x===0)
await new Promise(r=>setImmediate(r))
// Reproduce the four authored pivots without modifying or fetching the GLB.
// Offset the pivots to ensure the runtime respects their supplied rest pose.
const model=new T.Group(),pole=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
pole.name='Blank';pole.morphTargetInfluences=[0]
const knob=new T.Group(),spool=new T.Group(),tip=new T.Object3D()
knob.name='Crank';spool.name='Spool';tip.name='LineGuide'
spool.position.z=-.064;tip.position.set(.001,-.002,-1.34)
model.add(pole,knob,spool,tip)
GLTFLoader.prototype.loadAsync=async()=>({scene:model})
const tick=await spinning(new T.Group()),out=V()
tick(out,0,0)
assert(out.equals(tip.position))
assert.equal(spool.position.z,-.064)
assert.equal(spool.children[0].geometry.index.count/3,576)
for(const angle of [1,-2,3.7,Math.PI*8,0]){
 tick(out,angle,1)
 assert.equal(knob.rotation.x,angle)
 assert(Math.abs(spool.rotation.z+angle*3.3)<1e-8)
 assert(Math.abs(spool.position.z+.064)<=.003001)
 assert(out.distanceTo(tip.position.clone().add(V(.029,-.246,.025)))<1e-8)
}
// Decode finishes after launch. Keep the current guide in place, then
// switch over before paying out the next line.
const next=fixture(false)
next.rig.target()
next.rig.paint(.55,0,0,1)
const pos=next.line.geometry.attributes.position
const tipBefore=V().fromBufferAttribute(pos,5)
await new Promise(r=>setImmediate(r))
next.rig.paint(.55,0,0,1)
assert(tipBefore.distanceTo(V().fromBufferAttribute(pos,5))<1e-7)
assert.equal(next.line.geometry.drawRange.count,38)
next.rig.paint(3.45,0,0,1)
next.rig.target();next.rig.paint(.55,1,0,1)
assert.equal(next.line.geometry.drawRange.count,33)
hook.deregister()
// Exercise the distributed geometry and morph channels as well. Leave
// image decoding to the browser. The on-disk file stays untouched.
const bytes=readFileSync('public/models/rod.glb'),end=20+bytes.readUInt32LE(12)
const doc=JSON.parse(bytes.toString('utf8',20,end))
for(const mesh of doc.meshes)for(const primitive of mesh.primitives)delete primitive.material
delete doc.materials;delete doc.textures;delete doc.images
const json=JSON.stringify(doc)
assert(Buffer.byteLength(json)<=end-20)
bytes.fill(32,20,end);bytes.write(json,20)
const actual=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
GLTFLoader.prototype.loadAsync=async()=>actual
const actualRig=await spinning(new T.Group())
const blank=actual.scene.getObjectByName('Blank'),wire=actual.scene.getObjectByName('LineGuide')
const crank=actual.scene.getObjectByName('Crank'),rotor=actual.scene.getObjectByName('Spool')
const axis=rotor.position.z
const sample=V()
for(const flex of [0,.25,.5,1,0]){
 actualRig(out,3*flex,flex)
 assert.equal(crank.rotation.x,3*flex)
 assert(Math.abs(rotor.position.z-axis)<=.003001)
 assert.equal(blank.morphTargetInfluences[0],flex)
 let min=Infinity
 for(let i=0;i<blank.geometry.attributes.position.count;i++){
  blank.getVertexPosition(i,sample)
  min=Math.min(min,sample.distanceTo(out))
 }
 console.log('GLB',flex,min)
 if(!flex)assert(out.equals(wire.position))
 assert(min<.00035,'line end detached from the GLB guide')
}
console.log('PASS · six catches, 5 line guides, idle crank, indexed spindle, reduced motion')
