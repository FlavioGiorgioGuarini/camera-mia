// Bundle the existing WebP tiles, preserving the original vertex/index data and UVs.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
const root=new URL('../public/crossing/garage/',import.meta.url)
const original=await readFile(new URL('keypad.glb',root))
const jsonEnd=20+original.readUInt32LE(12)
const doc=JSON.parse(original.subarray(20,jsonEnd))
const binary=[original.subarray(jsonEnd+8)]
let size=binary[0].length
assert.equal(size,doc.buffers[0].byteLength)
assert.equal(size%4,0)
assert.equal(doc.images.length,16)
assert.equal(doc.extensionsRequired,undefined)
for(const image of doc.images){
 const [,name]=/^keypad-maps\/(100[1-8]_(?:Base_color|MR))\.png$/.exec(image.uri)
 const data=await readFile(new URL('keypad-preview/'+name+'.webp',root))
 assert.equal(data.toString('ascii',8,12),'WEBP')
 const pad=Buffer.alloc((4-data.length%4)%4)
 delete image.uri
 image.name=name
 image.bufferView=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.length})-1
 image.mimeType='image/webp'
 binary.push(data,pad)
 size+=data.length+pad.length
}
doc.buffers[0].byteLength=size
doc.extensionsRequired=doc.extensionsUsed=['EXT_texture_webp']
for(const texture of doc.textures){
 texture.extensions={EXT_texture_webp:{source:texture.source}}
 delete texture.source
}
const json=Buffer.from(JSON.stringify(doc))
const spaces=Buffer.alloc((4-json.length%4)%4,32)
const length=json.length+spaces.length
function words(...values){
 const buffer=Buffer.alloc(values.length*4)
 values.forEach((v,i)=>buffer.writeUInt32LE(v,4*i))
 return buffer
}
const glb=Buffer.concat([words(0x46546c67,2,28+length+size,length,0x4e4f534a),
 json,spaces,words(size,0x004e4942),...binary])
const target=new URL('keypad-panel.glb',root)
if(process.argv.includes('--write'))await writeFile(target,glb)
else assert.ok(glb.equals(await readFile(target)),'Rebuild the keypad with node scripts/keypad-pack.mjs --write')
console.log('Keypad GLB:',doc.meshes.length,'original meshes, 16 embedded tiles,',glb.length,'bytes')
