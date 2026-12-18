import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {godzilla} from '../src/lib/crossing/flight-godzilla.ts'

// Only skip browser image decoding. Exercise the same GLB, skeleton, mixer,
// animation sampler and skinned vertex positions used in the flight.
const bytes=readFileSync('public/crossing/flight/godzilla.glb')
assert.equal(createHash('sha256').update(bytes).digest('hex'),
 '749c1b9ed875352b72014a53e581fcde8c89646e4202b6cb65db365ac413da2f')
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
const {root,pose}=godzilla(scene,animations)
const mesh=scene.getObjectByName('Object_7')
assert.equal(mesh.skeleton.bones.length,130)
assert.equal(animations[0].tracks.length,378)
assert.equal(mesh.geometry.index.count,140694)
for(const name of ['map','normalMap','aoMap','emissiveMap'])assert(mesh.material[name]?.isTexture)
root.updateMatrixWorld(true)
mesh.computeBoundingBox()
const box=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
assert(Math.abs(box.min.y)<.001&&Math.abs(box.max.y-1)<.001)
const jaw=scene.getObjectByName('jawJA_JNT_1'),head=scene.getObjectByName('headJA_JNT_4')
const tail=scene.getObjectByName('tailJQ_JNT_75')
const pos=b=>root.worldToLocal(b.getWorldPosition(new T.Vector3()))
const angle=()=>new T.Vector3(0,1,0).applyQuaternion(head.getWorldQuaternion(new T.Quaternion()))
 .applyQuaternion(root.getWorldQuaternion(new T.Quaternion()).invert()).y
assert(pos(tail).z<0&&pos(head).z>0)
const start=pos(tail)
pose(6.5,false,0)
assert(start.distanceTo(pos(tail))>.25)
root.position.set(1,45,-122)
root.scale.setScalar(126)
root.rotation.set(.053,.43,.01)
for(const calm of [false,true])for(const t of [0,.9,2,2.95,6.6,8.35,9.95,37]){
 pose(t,calm,0)
 const shut=jaw.quaternion.clone(),low=angle()
 pose(t,calm,1)
 const high=angle(),open=jaw.quaternion.clone()
 assert(high>low&&open.angleTo(shut)>.75)
 const here=pos(head)
 for(let i=0;i<20;i++)pose(t,calm,1)
 assert(pos(head).distanceTo(here)<1e-6,'no drift when paused')
 root.updateMatrixWorld(true)
 mesh.skeleton.update()
 assert(mesh.skeleton.boneMatrices.every(Number.isFinite))
 pose(t,calm,0)
 assert(Math.abs(angle()-low)<1e-6)
}
console.log('PASS · exact Gojira GLB, 130 bones, 378 tracks, grounded, forward, roar, pause and recovery')
