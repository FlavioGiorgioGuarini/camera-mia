import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'
import {upholstery} from '../src/lib/crossing/theatre-ornaments.ts'
import {seats,seatX} from '../src/lib/crossing/theatre-map.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {viewport} from '../src/lib/crossing/viewport.ts'

const count=seats.reduce((k,row)=>k+row.n*2,0)
const V=(...xyz)=>new T.Vector3(...xyz)
// At the opening downbeat both files of readers should frame the
// conductor. A held wide shot must remain identical through the last bar.
for(const size of [[320,960],[390,844],[874,402],[768,1024],[1440,900]])for(const reduced of [false,true]){
 const camera=viewport().create(...size)
 let held
 for(const t of reduced?[0,3,6,9,11.25,12,13.2,14.95]:[0,.75,1.5,2.25,2.999]){
  theatreCamera({camera,reduced},'concert',t)
  camera.updateMatrixWorld()
  const conductor=V(0,2.87,-14.35).project(camera)
  assert(Math.abs(conductor.x)<.04&&Math.abs(conductor.y)<.3)
  for(const side of [-1,1])for(const {z} of seats.slice(0,2)){
   const head=V(side*seatX(0),1.25,z).project(camera)
   assert(side*head.x>0&&Math.abs(head.x)<.95&&head.y>-.85&&head.y<conductor.y-.1)
  }
  if(reduced){
   held??=camera.matrixWorld.clone()
   assert(camera.matrixWorld.equals(held))
  }
 }
}
for(const high of [false,true]){
 const scene=new T.Scene(),show=theatreAudience(scene,high)
 const house=scene.getObjectByName('IX · Platea')
 const chairs=house.getObjectByName('IX · Poltrone')
 const shade=house.getObjectByName('IX · Ombre delle poltrone')
 const staticBatches=house.children.filter(c=>c.isInstancedMesh)
 assert.equal(staticBatches.length,5)
 assert.equal(chairs.count,count)
 assert.equal(shade.count,count)
 const boxes=staticBatches.filter(m=>m!==chairs&&m!==shade)
 assert(boxes.every(m=>m.material===chairs.material&&m.geometry.index.count/3===132))
 const model=new T.Mesh(chairs.geometry,chairs.material),g=model.geometry
 const {position,normal,finish}=g.attributes
 assert(g.index.count/3<=(high?360:220))
 assert(position.count<=(high?217:165))
 assert(normal.array.every(Number.isFinite))
 const support=Array(3).fill(Infinity)
 for(let i=0;i<position.count;i++){
  const kind=finish.getX(i)
  if(kind!==3&&kind!==5)continue
  const k=kind===3?1:position.getX(i)>0?2:0
  support[k]=Math.min(support[k],position.getY(i))
 }
 assert(support.every(y=>Math.abs(y)<1e-6),'supports floating above parquet')
 const a=new T.Matrix4(),b=new T.Matrix4(),p=V()
 for(let i=0;i<count;i++){
  chairs.getMatrixAt(i,a);shade.getMatrixAt(i,b)
  b.premultiply(a.invert())
  assert(p.setFromMatrixPosition(b).distanceTo(V(0,.002,0))<1e-6)
 }
 for(const side of [-1,1])for(const direction of [-1,1]){
  const ray=new T.Raycaster(V(side*.291,.662-direction*.005,-direction),V(0,0,direction))
  const [cap]=ray.intersectObject(model)
  assert(cap&&Math.abs(cap.point.z)>.24&&cap.face.normal.z*direction<-.99,'open armrest')
  assert.equal(finish.getX(cap.face.a),4)
 }
 const {data,width}=shade.material.map.image
 function alpha(x,z){
  const u=Math.floor((.5+x)*width),v=Math.floor((.5-z/1.12)*width)
  return data[(v*width+u)*4+3]
 }
 assert(alpha(0,0)>215)
 assert(alpha(-.291,.023)>195&&alpha(.291,.023)>195)
 assert(alpha(.291,.29)<60&&alpha(0,-.55)===0)
 assert.equal(shade.material.depthWrite,false)
 const snapshots=staticBatches.map(m=>m.instanceMatrix.version)
 show('concert',1,false,1)
 show('incident',7,false,7)
 show('tour',4,false,0)
 assert.deepEqual(staticBatches.map(m=>m.instanceMatrix.version),snapshots)
 console.log('PASS ·',high?'high':'lite',{count,triangles:g.index.count/3,vertices:position.count,shadow:width})
}

// Shader hooks need their default neutral texels. No WebGL or image load.
globalThis.Image=class {}
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})}
const scene=new T.Scene()
const seat=upholstery(scene,true,'seating'),returns=upholstery(scene,true,true),curtain=upholstery(scene,true)
assert.equal(seat.normalMap,returns.normalMap)
assert.equal(seat.roughnessMap,curtain.roughnessMap)
assert.notEqual(seat.customProgramCacheKey(),returns.customProgramCacheKey())
for(const material of [seat,returns,curtain]){
 const shader={...T.ShaderLib.standard,uniforms:{}}
 material.onBeforeCompile(shader)
 assert.equal(shader.vertexShader.includes('attribute float finish'),material===seat)
 assert.equal(shader.fragmentShader.includes('seatLocal.xyz'),material===seat)
 assert.equal(shader.fragmentShader.includes('frameNormal'),material===seat)
 if(material===seat){
  const src=shader.fragmentShader
  assert(src.indexOf('float brass=')<src.indexOf('metalnessFactor=.39*brass'))
  assert(src.indexOf('float pile=')<src.indexOf('mix(frameNormal,normal,pile)'))
 }
}
console.log('PASS · 3 floor contacts, closed rails, five static batches, shared textures, separate curtain shader')
