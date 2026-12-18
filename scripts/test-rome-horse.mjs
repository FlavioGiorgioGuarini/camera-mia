import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {horse} from '../src/lib/crossing/rome-horse.ts'

// Exercise the shipped skin and both texture references without a canvas.
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const data=readFileSync('public/crossing/rome-horse.glb')
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
const {root,pose}=horse(scene)
const skin=scene.getObjectByName('Horse')
assert(skin.isSkinnedMesh)
assert(skin.material.map?.isTexture&&skin.material.roughnessMap?.isTexture)
assert(skin.geometry.index.count/3<100000)
root.updateMatrixWorld(true)
skin.computeBoundingBox()
const bounds=skin.boundingBox.clone().applyMatrix4(skin.matrixWorld)
assert(Math.abs(bounds.min.y)<.001&&Math.abs(bounds.max.y-2.15)<.001)
assert(bounds.max.z>.5) // muzzle faces the player

// Measure the actual deformed surface, including the curled knuckles.
const {skinIndex,skinWeight,position}=skin.geometry.attributes
const digits=['Thumb','Index','Middle','Ring','Little']
const groups=digits.map(()=>[])
for(let i=0;i<position.count;i++){
 for(let j=0;j<4;j++){
  if(skinWeight.getComponent(i,j)<.5)continue
  const joint=skin.skeleton.bones[skinIndex.getComponent(i,j)].name
  const id=digits.findIndex(name=>joint.startsWith(name))
  if(id>=0)groups[id].push(i)
 }
}
assert(groups.every(g=>g.length>90))
const p=new T.Vector3()
function sample(t,reduced=false){
 pose(t,reduced)
 root.updateMatrixWorld(true)
 return groups.map(ids=>{
  const box=new T.Box3()
  for(const i of ids)box.expandByPoint(skin.getVertexPosition(i,p).applyMatrix4(skin.matrixWorld))
  return box
 })
}
const low=sample(0)[2],rising=sample(.9)[2]
assert(low.max.y<.8&&rising.min.y>low.max.y&&rising.max.z>.45)
for(const reduced of [false,true]){
 for(const time of [1.5,2,5,9,13]){
  const [thumb,index,middle,ring,little]=sample(time,reduced)
  const rest=Math.max(thumb.max.y,index.max.y,ring.max.y,little.max.y)
  assert(middle.max.y>1.72&&middle.max.y-rest>.05,'Finger silhouette at '+time)
  assert(middle.max.x<-.3&&middle.min.z>.24,'Raised hand clear of face')
  assert(index.max.x<middle.max.x&&ring.max.x>middle.max.x)
 }
 assert(sample(13.55,reduced)[2].max.y<1.6)
 assert(sample(14,reduced)[2].max.y<.8)
}
// The reduced-motion hold is still. Seeking and replay must not accumulate rotations.
assert.deepEqual(sample(2,true),sample(12,true))
assert.deepEqual(sample(0)[2],low)
console.log('Rome horse OK. Grounded height 2.15 m, isolated middle finger, timed lift and release.')
