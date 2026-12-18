// node scripts/pack-dyson.mjs [path/to/dyson-hotcool-fan.zip]
// Repack the uploaded geometry, leaving the original FBX and PNGs intact.
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import * as T from 'three'
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

sharp.cache(false)
sharp.concurrency(1)
globalThis.window=globalThis
globalThis.FileReader=class{
 readAsArrayBuffer(blob){blob.arrayBuffer().then(value=>{this.result=value;this.onloadend()})}
}
// FBXLoader does not understand the exported specular and reflection slots.
// The original PBR maps are embedded directly below, bypassing those slots.
T.TextureLoader.prototype.load=()=>new T.Texture()
const archive=unzipSync(await readFile(process.argv[2]||homedir()+'/Downloads/dyson-hotcool-fan.zip'))
const fbx=archive['source/Dyson_Fan.fbx']
const model=new FBXLoader().parse(fbx.buffer.slice(fbx.byteOffset,fbx.byteOffset+fbx.byteLength),'')
model.updateMatrixWorld(true)
const foot=model.getObjectByName('Dyson_Fan_Fot')
const bottom=new T.Box3().setFromObject(foot,true).min.y
const root=new T.Group(),sweep=new T.Group()
root.name='Dyson'
sweep.name='oscillation'
sweep.position.y=.038
root.add(sweep)
const plastic=new T.MeshStandardMaterial({name:'Dyson_HotCool',roughness:1,metalness:1})
let triangles=0
for(const name of ['Dyson_Fan_Fot','Dyson_Fan_Mid','Dyson_Fan_Top']){
 const part=model.getObjectByName(name)
 const parent=part===foot?root:sweep
 // Metres, Y up. The rear inlet faces +Z, the Dyson wordmark and outlet face -Z.
 const g=part.geometry.clone().applyMatrix4(part.matrixWorld)
 g.rotateY(-Math.PI/2).scale(.01,.01,.01).translate(0,-bottom*.01-parent.position.y,0)
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))
 const item=new T.Mesh(mergeVertices(g,1e-7),plastic)
 item.name=name
 parent.add(item)
 triangles+=item.geometry.index.count/3
}
assert.equal(triangles,3416)
const glb=Buffer.from(await new GLTFExporter().parseAsync(root,{binary:true}))
const end=20+glb.readUInt32LE(12)
const json=JSON.parse(glb.subarray(20,end)),parts=[glb.subarray(end+8)]
let size=parts[0].length
json.images=[]
json.textures=[]
function embed(name,data){
 const bufferView=json.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.length})-1
 const pad=Buffer.alloc((-data.length)&3)
 parts.push(data,pad);size+=data.length+pad.length
 const source=json.images.push({name,bufferView,mimeType:'image/png'})-1
 return {index:json.textures.push({source})-1}
}
const texture=key=>archive['textures/Material.001_'+key+'.png']
// 24 MiB of RGBA texture memory at mip 0, under 32 MiB with full chains.
const width=1024,height=1024
const surface=json.materials[0]
const color=await sharp(texture('Base_color')).gamma().resize(2048,2048).png().toBuffer()
surface.pbrMetallicRoughness.baseColorTexture=embed('Albedo',color)
const vectors=await sharp(texture('Normal_DirectX')).resize(width,height).raw().toBuffer()
for(let i=0;i<vectors.length;i+=3){
 const x=vectors[i]-127.5,y=127.5-vectors[i+1],z=vectors[i+2]-127.5
 const k=127.5/(Math.hypot(x,y,z)||1)
 vectors[i]=Math.round(127.5+k*x)
 vectors[i+1]=Math.round(127.5+k*y)
 vectors[i+2]=Math.round(127.5+k*z)
}
const normal=await sharp(vectors,{raw:{width,height,channels:3}}).png().toBuffer()
surface.normalTexture=embed('Normal_OpenGL',normal)
const channel=key=>sharp(texture(key)).resize(width,height).extractChannel(0).raw().toBuffer()
const roughness=await channel('Roughness'),metallic=await channel('Metallic')
assert.equal(roughness.length,width*height)
assert.equal(metallic.length,width*height)
const pixels=Buffer.alloc(width*height*3,255)
for(let i=0;i<roughness.length;i++){
 pixels[3*i+1]=roughness[i]
 pixels[3*i+2]=metallic[i]
}
const orm=await sharp(pixels,{raw:{width,height,channels:3}}).png().toBuffer()
surface.pbrMetallicRoughness.metallicRoughnessTexture=embed('Roughness_Metallic',orm)
json.buffers[0].byteLength=size
const text=Buffer.from(JSON.stringify(json)),pad=Buffer.alloc((-text.length)&3,32)
const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
header.write('glTF');header.writeUInt32LE(2,4)
header.writeUInt32LE(28+text.length+pad.length+size,8)
header.writeUInt32LE(text.length+pad.length,12);header.write('JSON',16)
chunk.writeUInt32LE(size);chunk.write('BIN\0',4)
const out=Buffer.concat([header,text,pad,chunk,...parts])
await mkdir('public/room',{recursive:true})
await writeFile('public/room/dyson.glb',out)
console.log({triangles,bytes:out.length,dimensions:new T.Box3().setFromObject(root,true).getSize(new T.Vector3()).toArray()})
