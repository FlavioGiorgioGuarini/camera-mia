// Generate only the zoom levels selected by the panel. Keep all source PNGs
// and the self-contained preview byte-for-byte, including their original UVs.
import sharp from 'sharp'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {panelMaps} from '../src/lib/crossing/rome-keypad-sampling.ts'
const src=new URL('../public/crossing/garage/keypad-maps/',import.meta.url)
const dest=new URL('../public/crossing/garage/keypad-detail/',import.meta.url)
const write=process.argv.includes('--write')
sharp.cache(false)
sharp.concurrency(1)
const tiles=new Map()
for(const profile of ['high','cinematic'])for(let h=360;h<=2880;h+=4){
 for(const [name,w] of panelMaps(profile,Math.round(h*16/9),h))tiles.set(name+'-'+w+'.webp',{name,w})
}
let total=0
if(write)await fs.mkdir(dest,{recursive:true})
for(const [file,{name,w}] of tiles){
 const path=new URL(file,dest)
 if(write){
  const source=await fs.readFile(new URL(name+'.png',src))
  const {data:target,info:{channels}}=await sharp(source).resize(w,w).raw().toBuffer({resolveWithObject:true})
  const encoded=await sharp(target,{raw:{width:w,height:w,channels}})
    .webp({quality:name.endsWith('MR')?91:94,smartSubsample:true,effort:5}).toBuffer()
  const actual=await sharp(encoded).raw().toBuffer()
  assert.equal(actual.length,target.length)
  let error=0
  for(let i=0;i<actual.length;i++)error+=(actual[i]-target[i])**2
  const psnr=10*Math.log10(255*255*actual.length/error)
  console.log(file,channels,encoded.length,psnr.toFixed(2))
  assert(psnr>28)
  await fs.writeFile(path,encoded)
 }
 const buf=await fs.readFile(path)
 const meta=await sharp(buf).metadata()
 assert.equal(meta.width,w);assert.equal(meta.height,w);assert.equal(meta.format,'webp')
 total+=buf.length
}
assert.equal((await fs.readdir(dest)).length,tiles.size)
assert(total<8*1024*1024)
console.log(tiles.size,'keypad inspection maps',total,'bytes')
