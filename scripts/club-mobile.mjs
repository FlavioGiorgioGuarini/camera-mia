// Offline build for the compact dance floor. Keep the rig, animations,
// attributes and index buffers byte-for-byte, including the artist metadata.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'

const dir=new URL('../public/crossing/club/',import.meta.url)
const src=readFileSync(new URL('biped.glb',dir))
const end=20+src.readUInt32LE(12)
const gltf=JSON.parse(src.subarray(20,end)),bin=src.subarray(end+8)
assert.equal(bin.length,gltf.buffers[0].byteLength)
const views=gltf.bufferViews,first=gltf.images[0].bufferView
// This particular source puts all image views last, in texture order.
assert.equal(first+gltf.images.length,views.length)
const start=views[first].byteOffset
for(const view of views.slice(0,first))assert((view.byteOffset??0)+view.byteLength<=start)
const chunks=[bin.subarray(0,start)]
let size=start,oldPixels=0,pixels=0
for(const [i,image] of gltf.images.entries()){
 assert.equal(image.bufferView,first+i)
 assert.equal(image.mimeType,'image/webp')
 const view=views[first+i]
 const texture=sharp(bin.subarray(view.byteOffset,view.byteOffset+view.byteLength))
 const {width,height}=await texture.metadata()
 oldPixels+=width*height
 const {data,info}=await texture.resize(640,640,{fit:'inside',withoutEnlargement:true})
  .webp({quality:91,alphaQuality:100,effort:5,smartSubsample:true}).toBuffer({resolveWithObject:true})
 pixels+=info.width*info.height
 const pad=(-data.length)&3
 chunks.push(data,Buffer.alloc(pad))
 view.byteOffset=size
 view.byteLength=data.length
 size+=data.length+pad
}
gltf.buffers[0].byteLength=size
const text=Buffer.from(JSON.stringify(gltf)),json=Buffer.concat([text,Buffer.alloc((-text.length)&3,32)])
const out=Buffer.concat([src.subarray(0,20),json,src.subarray(end,end+8),...chunks])
out.writeUInt32LE(out.length,8)
out.writeUInt32LE(json.length,12)
out.writeUInt32LE(size,20+json.length)
assert(pixels<oldPixels/6&&out.length<src.length/2)
assert.deepEqual(out.subarray(28+json.length,28+json.length+start),bin.subarray(0,start))
writeFileSync(new URL('biped-lite.glb',dir),out)
console.log('Biped · bytes',src.length,out.length,'texels',oldPixels,pixels)
