// node scripts/pack-liberty.mjs [path/to/liberty-chica.zip]
// Extract the original FBX and all four maps in memory, retaining the native
// map dimensions, skinning, triangle count and full Liberty-specific idle take.
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import * as T from 'three'
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

sharp.cache(false)
sharp.concurrency(1)
const path=process.argv[2]||homedir()+'/Downloads/liberty-chica.zip'
const pack=unzipSync(execFileSync('unzip',['-p',path,'source/*.zip'],{maxBuffer:20<<20}))
const bytes=pack['Liberty_ChicaPrefab (merge).fbx']
globalThis.window=globalThis
globalThis.FileReader=class{
 readAsArrayBuffer(blob){blob.arrayBuffer().then(value=>{this.result=value;this.onloadend()})}
}
T.TextureLoader.prototype.load=()=>new T.Texture()
const model=new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const mesh=model.getObjectByName('Body_Geo')
const idle=T.AnimationClip.findByName(model.animations,'Liberty_Chica--Idle')
assert(mesh.isSkinnedMesh&&idle)
model.updateMatrixWorld(true)
model.traverse(o=>{o.userData={}})
const {position,uv}=mesh.geometry.attributes
assert.equal(position.count,81522)
for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))

// The FBX assigns the two pairs of eyes separate white, untextured
// materials. Tint their existing vertices in the respective bind spaces.
const tint=new Uint8Array(position.count*3).fill(255)
const p=new T.Vector3(),eye=new T.Vector3()
for(const {materialIndex:id,start,count} of mesh.geometry.groups.slice(1)){
 const normal=id===1?new T.Vector3(-1,0,0):new T.Vector3(0,0,1)
 for(let i=start;i<start+count;i++){
  p.fromBufferAttribute(position,i)
  const left=id===1?p.z>-.10:p.x>0
  const joint=(left?'L_':'R_')+(id===1?'Cupcake_':'')+'Eye_Bn'
  model.getObjectByName(joint).getWorldPosition(eye)
  const dot=p.sub(eye).normalize().dot(normal)
  tint.set(dot>.958?[3,5,7]:dot>.847?[51,164,188]:[224,229,203],i*3)
 }
}
mesh.geometry.setAttribute('color',new T.BufferAttribute(tint,3,true))
mesh.geometry=mergeVertices(mesh.geometry,1e-6)
mesh.material=mesh.material.map(({name},i)=>new T.MeshStandardMaterial({
 name,vertexColors:true,metalness:i?0:1,roughness:i?.24:1,emissive:i?0x231909:0xffffff
}))
const raw=Buffer.from(await new GLTFExporter().parseAsync(model,{binary:true,animations:[idle]}))
const end=20+raw.readUInt32LE(12)
const json=JSON.parse(raw.subarray(20,end)),parts=[raw.subarray(end+8)]
let size=parts[0].length
json.images=[]
json.textures=[]
async function embed(name){
 const src=pack['Liberty_Chica_'+name+'.png']
 let image=sharp(src).removeAlpha()
 if(name==='MRAC'){
  const {data,info}=await image.raw().toBuffer({resolveWithObject:true})
  assert.equal(info.channels,3)
  // Source R=metalness, G=roughness, B=ambient occlusion. glTF uses BGR.
  for(let i=0;i<data.length;i+=3){
   const m=data[i];data[i]=data[i+2];data[i+2]=m
  }
  image=sharp(data,{raw:info})
 }
 const png=name==='Emission'
 const data=await (png?image.png():image.jpeg({quality:name==='Normal'?96:94,chromaSubsampling:'4:4:4'})).toBuffer()
 const bufferView=json.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.length})-1
 const pad=Buffer.alloc((-data.length)&3)
 parts.push(data,pad);size+=data.length+pad.length
 const source=json.images.push({name,bufferView,mimeType:png?'image/png':'image/jpeg'})-1
 return {index:json.textures.push({source})-1}
}
const body=json.materials.find(m=>m.name==='Liberty_Chica_Body')
body.pbrMetallicRoughness.baseColorTexture=await embed('Albedo')
body.normalTexture=await embed('Normal')
body.pbrMetallicRoughness.metallicRoughnessTexture=body.occlusionTexture=await embed('MRAC')
body.emissiveTexture=await embed('Emission')
json.buffers[0].byteLength=size
const text=Buffer.from(JSON.stringify(json)),pad=Buffer.alloc((-text.length)&3,32)
const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
header.write('glTF');header.writeUInt32LE(2,4)
header.writeUInt32LE(28+text.length+pad.length+size,8)
header.writeUInt32LE(text.length+pad.length,12);header.write('JSON',16)
chunk.writeUInt32LE(size);chunk.write('BIN\0',4)
const out=Buffer.concat([header,text,pad,chunk,...parts])
await mkdir('public/crossing/flight',{recursive:true})
await writeFile('public/crossing/flight/liberty.glb',out)
console.log({bytes:out.length,vertices:mesh.geometry.attributes.position.count,triangles:mesh.geometry.index.count/3,
 joints:mesh.skeleton.bones.length,tracks:idle.tracks.length,clip:idle.name})
