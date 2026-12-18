import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {visitor} from '../src/lib/crossing/forest-visitor.ts'

// Keep the source skeleton and vertices intact. Only bitmap decoding needs a
// stand-in when sampling skin weights in Node without a WebGL context.
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const source=readFileSync('public/crossing/night/slender.glb')
const packed=readFileSync('public/crossing/night/slender-web.glb.gz')
assert(packed.length<source.length/4)
const data=gunzipSync(packed)
function verifyRig(glb){
 const end=20+glb.readUInt32LE(12)
 const {buffers,images,bufferViews,...rig}=JSON.parse(glb.subarray(20,end))
 const length=bufferViews[images[0].bufferView].byteOffset
 assert.equal(glb.length,end+8+buffers[0].byteLength)
 return {rig,bytes:glb.subarray(end+8,end+8+length),layout:bufferViews.slice(0,images[0].bufferView)}
}
assert.deepEqual(verifyRig(data),verifyRig(source))
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
const {root,pose}=visitor(scene,animations)
const point=name=>root.getObjectByName(name).getWorldPosition(new T.Vector3())
const vertex=new T.Vector3()
const skin=scene.getObjectByName('Object_17')
function sample(t,calm){
 pose(t,calm)
 root.updateMatrixWorld(true)
 return point('Head_028')
}
const head=sample(0,false)
assert(Math.abs(new T.Box3().setFromObject(skin,true).max.y-2.6)<.01)
assert(Math.abs(new T.Box3().setFromObject(scene.getObjectByName('Object_21'),true).min.y)<.01)
const fingers=['Index2R_052','Thumb2R_056','Ring2R_061','Pinky2R_064']
for(const calm of [false,true]){
 for(const t of [1.15,1.66,2.38,2.85]){
  sample(t,calm)
  const tip=point('Middle3R_059')
  assert(tip.z>.86&&tip.x<-.14&&tip.y>2.27)
  for(const name of fingers)assert(tip.y-point(name).y>.09,name)
  const fist=new T.Box3()
  for(let i=0;i<skin.geometry.attributes.position.count;i++){
   skin.localToWorld(skin.getVertexPosition(i,vertex))
   if(vertex.z>.77)fist.expandByPoint(vertex)
  }
  assert(fist.max.y>2.34&&fist.max.x<-.14)
  for(const aspect of [16/9,.42]){
   const camera=new T.PerspectiveCamera(aspect<1?55:37,aspect,.04,350)
   camera.position.set(0,2.38,1.95)
   camera.lookAt(aspect<1?-.18:-.105,2.3,.42)
   camera.updateMatrixWorld()
   for(const p of [tip,...fingers.map(point),point('Head_028')]){
    const ndc=p.clone().project(camera)
    assert(Math.max(Math.abs(ndc.x),Math.abs(ndc.y),Math.abs(ndc.z))<1)
   }
  }
 }
 const lunged=sample(3.45,calm)
 assert(lunged.z-head.z>(calm?.27:.4))
 assert(lunged.y<head.y&&point('HandR_050').y<1.3)
 assert(lunged.distanceTo(sample(3.45,calm))<1e-5)
 assert(head.distanceTo(sample(0,calm))<1e-5)
}
console.log('PASS · visitor GLB, actual skinned fist, curled fingers, portrait and landscape, mask lunge, comfort and rewind')
