// Run from the repo root. Keep the uploaded GLB and every geometry, animation
// and skin byte. Repack only the embedded texture views for WebGL delivery.
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import sharp from 'sharp'
sharp.concurrency(1)
sharp.cache(false)
const folder='public/crossing/night/'
const source=await readFile(folder+'slender.glb')
const end=20+source.readUInt32LE(12)
const json=JSON.parse(source.subarray(20,end)),binary=source.subarray(end+8)
assert.equal(json.images.length,10)
assert(json.materials.every(m=>!m.alphaMode||m.alphaMode==='OPAQUE'))
const views=json.bufferViews,first=json.images[0].bufferView
assert(json.accessors.every(a=>a.bufferView<first))
const parts=[binary.subarray(0,views[first].byteOffset)]
let length=parts[0].length
for(const [i,image] of json.images.entries()){
 assert.equal(image.bufferView,first+i)
 const view=views[first+i],original=binary.subarray(view.byteOffset,view.byteOffset+view.byteLength)
 const edge=[1536,1024,1024,1024,256,512,768,768,256,256][i]
 const tex=await sharp(original).resize({width:edge,withoutEnlargement:true})
  .jpeg({quality:92,chromaSubsampling:'4:4:4'}).toBuffer()
 image.mimeType='image/jpeg'
 view.byteOffset=length;view.byteLength=tex.length
 const padding=Buffer.alloc((-tex.length)&3)
 parts.push(tex,padding)
 length+=tex.length+padding.length
}
json.buffers[0].byteLength=length
const description=Buffer.from(JSON.stringify(json))
const header=Buffer.alloc(20),chunk=Buffer.alloc(8),pad=Buffer.alloc((-description.length)&3,32)
header.write('glTF');header.writeUInt32LE(2,4)
header.writeUInt32LE(28+description.length+pad.length+length,8)
header.writeUInt32LE(description.length+pad.length,12);header.write('JSON',16)
chunk.writeUInt32LE(length);chunk.write('BIN\0',4)
const target=gzipSync(Buffer.concat([header,description,pad,chunk,...parts]),{level:9})
console.log(source.length,'to',target.length,'bytes over wire')
await writeFile(folder+'slender-web.glb.gz',target)
