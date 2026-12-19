// Repack only the embedded images. All animation and geometry views stay
// byte-identical to the originals, including the floor and door tracks.
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const dest=fileURLToPath(new URL('../public/crossing/garage/',import.meta.url))
const source=process.argv[2]??dest
sharp.concurrency(1)
sharp.cache(false)
const pad=(b,c=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,c)])
async function compact(id,edge,quality){
 const raw=await readFile(join(source,id+'.glb'))
 assert.equal(raw.readUInt32LE(0),0x46546c67)
 const n=raw.readUInt32LE(12),doc=JSON.parse(raw.toString('utf8',20,n+20))
 assert.equal(doc.buffers.length,1)
 const images=new Map(doc.images.map(i=>[i.bufferView,i]))
 const chunks=[]
 let offset=0
 for(const [i,view] of doc.bufferViews.entries()){
  const start=28+n+(view.byteOffset??0)
  let bytes=raw.subarray(start,start+view.byteLength)
  const img=images.get(i)
  if(img){
   bytes=await sharp(bytes).resize({width:edge,height:edge,fit:'inside',withoutEnlargement:true})
    .webp({quality,alphaQuality:96,effort:5}).toBuffer()
   img.mimeType='image/webp'
  }
  view.byteOffset=offset
  view.byteLength=bytes.length
  const aligned=pad(bytes)
  chunks.push(aligned)
  offset+=aligned.length
 }
 const ext='EXT_texture_webp'
 for(const t of doc.textures){
  assert(Number.isInteger(t.source))
  t.extensions={...t.extensions,[ext]:{source:t.source}}
  delete t.source
 }
 for(const key of ['extensionsUsed','extensionsRequired'])doc[key]=[...doc[key]??[],ext]
 doc.buffers[0].byteLength=offset
 const json=pad(Buffer.from(JSON.stringify(doc)),32)
 const header=Buffer.from(raw.subarray(0,20))
 header.writeUInt32LE(28+json.length+offset,8)
 header.writeUInt32LE(json.length,12)
 const bin=Buffer.from(raw.subarray(20+n,28+n))
 bin.writeUInt32LE(offset,0)
 const glb=Buffer.concat([header,json,bin,...chunks])
 return id==='factory'?gzipSync(glb,{level:9}):glb
}
const elevator=await compact('elevator',512,84)
const factory=await compact('factory',384,80)
console.log('Cabin',elevator.length,'factory',factory.length,'total',factory.length+elevator.length,'bytes')
assert(factory.length+elevator.length<4_000_000)
await mkdir(dest,{recursive:true})
await writeFile(join(dest,'elevator-lite.glb'),elevator)
await writeFile(join(dest,'factory-lite.glb.gz'),factory)
