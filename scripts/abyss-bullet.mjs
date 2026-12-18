// Run from the project root: node scripts/abyss-bullet.mjs [source.zip]
// Embed both supplied PNG files unchanged. Remove only the unused Mixamo
// animation/skin. Mesh-space positions already describe the projectile's
// original straight rest pose (rounded nose +Z, exhaust -Z, arms below).
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import * as T from 'three'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'

const digest='f11d33500ec8e8ec5554e04973160b64561109f9f524079016cce8bb55d629c8'
const source=resolve(process.argv[2]||join(homedir(),'Downloads/game-cube-mario-party-7-bullet-bill.zip'))
assert.equal(createHash('sha256').update(readFileSync(source)).digest('hex'),digest,'Unexpected source archive')
const read=path=>execFileSync('unzip',['-p',source,path])

// No DOM image decoding: FBXLoader resolves map names, and the GLB directly
// references the corresponding original texture bytes in the ZIP archive.
globalThis.window={URL}
T.TextureLoader.prototype.load=()=>new T.Texture()
const file=read('source/GameCube - Mario Party 7 - Bullet Bill.fbx')
const scene=new FBXLoader().parse(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
scene.updateMatrixWorld(true)
const objects=['killer','arm_R','arm_L','fire'].map(name=>scene.getObjectByName(name))
const shapes=objects.map(obj=>obj.geometry.clone().applyMatrix4(obj.matrixWorld))
const bounds=new T.Box3().setFromBufferAttribute(shapes[0].attributes.position)
const center=bounds.getCenter(new T.Vector3()),length=bounds.max.z-bounds.min.z
assert.ok(Math.abs(length-155.52)<.02)
assert.ok(shapes[3].attributes.position.getZ(0)<center.z) // exhaust
const doc={
 asset:{version:'2.0',generator:'Camera mia / FBX static rest pose'},scene:0,scenes:[{nodes:[]}],
 meshes:[],nodes:[],materials:[],images:[],textures:[],bufferViews:[],accessors:[]
}
const chunks=[]
let size=0,triangles=0
function view(bytes){
 const padding=Buffer.alloc((4-bytes.length%4)%4)
 const i=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.length})-1
 chunks.push(bytes,padding);size+=bytes.length+padding.length
 return i
}
function attribute(attr,pos=false){
 const a={bufferView:view(Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength)),componentType:5126,count:attr.count,type:'VEC'+attr.itemSize}
 if(pos){
  const b=new T.Box3().setFromBufferAttribute(attr)
  a.min=b.min.toArray();a.max=b.max.toArray()
 }
 return doc.accessors.push(a)-1
}
for(const name of ['m200','m201']){
 const bufferView=view(read('textures/'+name+'.png'))
 doc.textures.push({source:doc.images.push({name,bufferView,mimeType:'image/png'})-1})
}
for(const [i,shape] of shapes.entries()){
 const {name,material}=objects[i]
 const mat=Array.isArray(material)?material[0]:material
 const index=doc.images.findIndex(image=>image.name===mat.map.name)
 assert.ok(index>=0)
 assert.equal(shape.index,null)
 shape.translate(-center.x,-center.y,-center.z).scale(1/length,1/length,1/length)
 const {position,normal,uv}=shape.attributes
 // FBX uses bottom-origin UVs. Keep out-of-range coordinates tiled.
 for(let j=0;j<uv.count;j++)uv.setY(j,1-uv.getY(j))
 const attributes={POSITION:attribute(position,true),NORMAL:attribute(normal),TEXCOORD_0:attribute(uv)}
 const pbrMetallicRoughness={baseColorTexture:{index},baseColorFactor:[...mat.color.toArray(),1],metallicFactor:0,roughnessFactor:.78}
 doc.materials.push({name:mat.name,pbrMetallicRoughness})
 doc.meshes.push({name,primitives:[{attributes,material:i}]})
 doc.nodes.push({name,mesh:i})
 doc.scenes[0].nodes.push(i)
 triangles+=position.count/3
}
assert.equal(triangles,478)
doc.buffers=[{byteLength:size}]
const json=Buffer.from(JSON.stringify(doc)),padded=Buffer.alloc((json.length+3)&~3,32)
json.copy(padded)
const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+padded.length+size,8)
header.writeUInt32LE(padded.length,12);header.write('JSON',16)
chunk.writeUInt32LE(size);chunk.write('BIN\0',4)
const out=Buffer.concat([header,padded,chunk,...chunks])
mkdirSync('public/abyss',{recursive:true})
writeFileSync('public/abyss/bullet.glb',out)
console.log({triangles,bytes:out.length,sha256:createHash('sha256').update(out).digest('hex')})
