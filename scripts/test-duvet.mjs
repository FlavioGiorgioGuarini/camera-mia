import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {dressPanel} from '../src/lib/cotton.ts'

// Curved and flat panels should keep the same crest, but a valley must
// receive less sky. No light, texture loader or canvas is needed.
function centre(bend){
 const g=new T.PlaneGeometry(.2,.2,16,16),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=-p.getY(i)
  p.setXYZ(i,x,bend*(x*x+z*z),z)
 }
 g.computeVertexNormals()
 dressPanel(g,new Float32Array(p.count).fill(1),1,1)
 return g.attributes.color.getX(144)
}
assert.equal(centre(0),centre(-4))
assert(centre(4)<centre(0)*.91)

// Exercise the real interior batching, with the original undercoats and
// no image requests. Shim only the canvas operations used by contact().
const hooks=registerHooks({resolve(id,c,next){
 if(c.parentURL?.includes('/src/lib/')&&/^\.\/[a-z-]+$/.test(id))id+='.ts'
 return next(id,c)
}})
const {interior}=await import('../src/lib/interior.ts').finally(()=>hooks.deregister())
const noop=()=>{},original=T.ImageLoader.prototype.load,doc=globalThis.document,pixel=globalThis.ImageData
globalThis.ImageData??=class ImageData{constructor(data,width,height){Object.assign(this,{data,width,height})}}
T.ImageLoader.prototype.load=noop
const ctx={save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,createRadialGradient:()=>({addColorStop:noop}),fillRect:noop}
globalThis.document={createElement:()=>({getContext:()=>ctx})}
async function check(lite){
 const bed=new T.Group(),scene=new T.Scene(),targets={bed,sponsor:new T.Group(),bag:new T.Group(),rack:new T.Group()}
 scene.add(...Object.values(targets))
 await interior(scene,targets,lite,false,new T.Vector3(),Promise.resolve(undefined))
 const shell=bed.getObjectByName('folded ecru duvet')
 const {normalMap,roughnessMap}=shell.material
 assert(normalMap&&roughnessMap)
 const {position,uv,selvage,color}=shell.geometry.attributes
 assert(color.normalized&&selvage.normalized)
 const stride=shell.geometry.parameters.widthSegments+1
 const arc=[],a=new T.Vector3(),b=new T.Vector3()
 for(let start=stride;start<position.count;start+=stride){
  let span=0
  for(let i=start;i<start+stride;i++){
   span+=a.fromBufferAttribute(position,i).distanceTo(b.fromBufferAttribute(position,i-stride))
   assert(selvage.getX(i)>=0&&selvage.getX(i)<=1)
  }
  arc.push(span/(uv.getY(start)-uv.getY(start-stride)))
  assert.equal(selvage.getX(start),0)
 }
 assert(Math.min(...arc)>0&&Math.max(...arc)/Math.min(...arc)<1.001)
 const buffers=[],bounds=new T.Box3()
 bed.traverse(o=>{
  if(!o.isMesh||!o.geometry.index||o.material.normalMap!==normalMap)return
  assert.equal(o.material.roughnessMap,roughnessMap)
  bounds.expandByObject(o,true)
  buffers.push(o.geometry)
 })
 assert.equal(buffers.length,4)
 const clearance=bounds.min.y+.745
 assert(clearance>=0&&clearance<.009,'Floor clearance (m): '+clearance)
 let bytes=0,triangles=0
 for(const g of buffers){
  assert(g.index&&g.index.array.every(i=>i<g.attributes.position.count))
  bytes+=g.index.array.byteLength
  triangles+=g.index.count/3
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,g.attributes.position.count)
   assert(a.array.every(Number.isFinite))
   bytes+=a.array.byteLength
  }
  if(g.attributes.color)assert(g.attributes.selvage.normalized)
 }
 assert.equal(triangles,lite?28784:109336)
 assert(bytes<(lite?730000:2700000))
 const shader={...T.ShaderLib.standard}
 shell.material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('vSelvage=selvage'))
 assert(shader.fragmentShader.includes('texelRoughness.g')&&shader.fragmentShader.includes('reflectedLight.indirectDiffuse'))
 console.log('PASS bedding',lite?'lite':'high',{triangles,bytes,meshes:buffers.length,clearance})
}
try{
 for(const lite of [true,false])await check(lite)
}finally{
 T.ImageLoader.prototype.load=original
 if(doc===undefined)delete globalThis.document
 else globalThis.document=doc
 if(pixel===undefined)delete globalThis.ImageData
}
