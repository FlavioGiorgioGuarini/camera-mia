// Fit the Pages archive without altering dist, the original 4K maps, or any
// historical URL. Only PNG's lossless DEFLATE envelope changes at packaging.
import assert from 'node:assert/strict'
import {cpSync,readFileSync,readdirSync,statSync,writeFileSync,mkdirSync} from 'node:fs'
import {constants,crc32,deflateSync,inflateSync} from 'node:zlib'
import {join,resolve} from 'node:path'

function parts(data){
 const chunks=[]
 for(let i=8;i<data.length;){
  const n=data.readUInt32BE(i),end=i+n+12
  const type=data.toString('ascii',i+4,i+8)
  assert.equal(crc32(data.subarray(i+4,end-4)),data.readUInt32BE(end-4))
  chunks.push({type,chunk:data.subarray(i,end)})
  i=end
 }
 const first=chunks.findIndex(c=>c.type==='IDAT')
 const last=chunks.findLastIndex(c=>c.type==='IDAT')
 assert(first>0&&last<chunks.length-1)
 const blocks=chunks.slice(first,last+1)
 assert(blocks.every(c=>c.type==='IDAT'))
 return {
  before:Buffer.concat([data.subarray(0,8),...chunks.slice(0,first).map(c=>c.chunk)]),
  raw:inflateSync(Buffer.concat(blocks.map(c=>c.chunk.subarray(8,-4))),{maxOutputLength:128*1024*1024}),
  after:Buffer.concat(chunks.slice(last+1).map(c=>c.chunk))
 }
}
// Only retain the compressed bytes between tiles. Each inflated 4K image
// takes 48–64 MiB, and the active tile also needs its verification buffer.
const replacements=new Map()
let saved=0
function pack(name,options){
 const file='crossing/garage/keypad-maps/'+name+'.png'
 const source=readFileSync(join('dist',file))
 assert(source.equals(readFileSync(join('public',file))),file)
 const original=parts(source)
 const compressed=deflateSync(original.raw,options)
 const block=Buffer.alloc(compressed.length+12)
 block.writeUInt32BE(compressed.length)
 block.write('IDAT',4)
 compressed.copy(block,8)
 block.writeUInt32BE(crc32(block.subarray(4,-4)),block.length-4)
 const packed=Buffer.concat([original.before,block,original.after])
 if(packed.length>=source.length)return
 const verified=parts(packed)
 for(const key of ['before','raw','after'])assert(verified[key].equals(original[key]),file+' '+key)
 replacements.set(resolve('dist',file),{file,packed})
 saved+=source.length-packed.length
 console.log('Lossless PNG',name,'saved',source.length-packed.length)
}
pack('1005_Base_color',{level:9})
// The metalness/roughness maps benefit from filtered data compression.
// Avoid spending CI time deflating tiles with negligible measured savings.
for(const tile of [1001,1002,1003,1005,1007,1008]){
 pack(tile+'_MR',{level:6,strategy:constants.Z_FILTERED})
}
assert(saved>0)
let bytes=-saved
for(const f of readdirSync('dist',{recursive:true})){
 const info=statSync(join('dist',f))
 if(info.isFile())bytes+=info.size
}
console.log('Pages bytes',bytes,'saved',saved,'all scanlines and metadata unchanged')
assert(bytes<2**30)
if(process.argv[2]){
 const dest=resolve(process.argv[2])
 mkdirSync(dest)
 cpSync('dist',dest,{recursive:true,filter:f=>!replacements.has(resolve(f))})
 for(const {file,packed} of replacements.values())writeFileSync(join(dest,file),packed,{flag:'wx'})
}
