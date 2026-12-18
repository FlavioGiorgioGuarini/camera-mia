import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import sharp from 'sharp'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {unzipSync} from 'three/addons/libs/fflate.module.js'

sharp.cache(false)
sharp.concurrency(1)
const data=readFileSync('public/room/dyson.glb')
assert(data.length<800000)
const end=20+data.readUInt32LE(12)
const json=JSON.parse(data.subarray(20,end)),binary=data.subarray(end+8)
const images={}
let mipBytes=0
for(const img of json.images){
 const {byteOffset,byteLength}=json.bufferViews[img.bufferView]
 const src=binary.subarray(byteOffset,byteOffset+byteLength)
 const {width,height}=await sharp(src).metadata()
 assert.equal(width,img.name==='Albedo'?2048:1024)
 assert.equal(height,width)
 for(let size=width;size>=1;size/=2)mipBytes+=size*size*4
 images[img.name]=src
}
assert.equal(json.images.length,3)
assert(mipBytes<=32*1024*1024)
const orm=await sharp(images.Roughness_Metallic).raw().toBuffer()
const normal=await sharp(images.Normal_OpenGL).raw().toBuffer()
for(let i=0;i<normal.length;i+=3*47){
 assert.equal(orm[i],255)
 const len=Math.hypot(normal[i]-127.5,normal[i+1]-127.5,normal[i+2]-127.5)
 assert(Math.abs(len-127.5)<1)
}
// Optional source comparison is local only. CI needs just the published GLB.
if(process.argv[2]){
 const zip=unzipSync(readFileSync(process.argv[2]))
 const map=name=>sharp(zip['textures/Material.001_'+name+'.png']).resize(1024,1024)
 const n=await map('Normal_DirectX').raw().toBuffer()
 const g=await map('Roughness').extractChannel(0).raw().toBuffer()
 const b=await map('Metallic').extractChannel(0).raw().toBuffer()
 for(let i=0;i<g.length;i++){
  assert.equal(orm[3*i+1],g[i]);assert.equal(orm[3*i+2],b[i])
  // This asset is almost flat, with G=127/128 after downsampling.
  assert((normal[3*i+1]-127.5)*(n[3*i+1]-127.5)<0)
 }
}
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
const foot=scene.getObjectByName('Dyson_Fan_Fot'),pivot=scene.getObjectByName('oscillation')
const mid=scene.getObjectByName('Dyson_Fan_Mid'),head=scene.getObjectByName('Dyson_Fan_Top')
assert.equal(pivot.position.y,.038)
assert(mid.parent===pivot&&head.parent===pivot&&foot.parent!==pivot)
assert.equal([foot,mid,head].reduce((n,m)=>n+m.geometry.index.count,0),3416*3)
const m=head.material
assert(m.map&&m.normalMap&&m.roughnessMap&&m.roughnessMap===m.metalnessMap)
const bounds=new T.Box3().setFromObject(scene,true)
assert(Math.abs(bounds.min.y)<1e-5&&Math.abs(bounds.max.y-.721989)<1e-5)
const fixed=foot.matrixWorld.clone()
for(const yaw of [-.65,0,.65]){
 pivot.rotation.y=yaw
 scene.updateMatrixWorld(true)
 assert(foot.matrixWorld.equals(fixed))
 const start=pivot.localToWorld(new T.Vector3(0,.09,.16))
 const ray=new T.Raycaster(start,pivot.getWorldDirection(new T.Vector3()).negate())
 const [hit]=ray.intersectObject(head)
 assert(hit&&Math.abs(hit.distance-.062)<.001)
}
console.log('PASS · Dyson, 3,416 triangles, fixed foot, rotating controls, 2K+1K+1K textures, mip bytes',mipBytes)
