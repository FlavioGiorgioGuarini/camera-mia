import './rupture.mjs'
import {strict as assert} from 'node:assert'
import {readFileSync,readdirSync} from 'node:fs'
import * as T from 'three'
import {surfaces} from '../src/lib/crossing/forest-surfaces.ts'
import {localize} from '../src/lib/crossing/forest-text.ts'
const languages=Object.keys(Object.assign({},...['content','locales'].map(name=>JSON.parse(readFileSync('src/'+name+'.json')))))
const guidance=languages.map(lang=>localize(lang,false).guidance)
assert.equal(guidance.length,14)
assert(guidance.every(s=>s.trim().length>0))
assert.equal(new Set(guidance).size,14)
const expected=new Set()
function check(src){
 const file=src.slice('/camera-mia/'.length)
 const bytes=readFileSync('dist/'+file)
 assert.equal(bytes.toString('ascii',0,4),'RIFF')
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.equal(bytes.readUInt32LE(4)+8,bytes.length)
 let offset=12
 while(offset<bytes.length){
  const chunk=bytes.toString('ascii',offset,offset+4)
  assert.ok(['VP8 ','VP8L','VP8X'].includes(chunk),file+' '+chunk)
  const size=bytes.readUInt32LE(offset+4)
  offset+=8+size+(size&1)
 }
 assert.equal(offset,bytes.length)
 expected.add(file.slice('grove/'.length))
 return bytes.length
}
const load=T.TextureLoader.prototype.load
try{
 for(const high of [false,true]){
  const requests=[]
  T.TextureLoader.prototype.load=function(url,ready){
   const texture=new T.Texture()
   requests.push({url,ready,texture})
   return texture
  }
  const maps=surfaces(high,'/camera-mia/')
  const names=['pine','needles','tarmac','steel'].flatMap(tile=>['albedo','normal','roughness'].map(layer=>
   '/camera-mia/grove/'+tile+'-'+layer+(high?'':'-s')+'.webp'))
  assert.deepEqual(requests.map(r=>r.url),names)
  const total=names.reduce((size,path)=>size+check(path),0)
  assert(total<(high?3200000:800000))
  let ready=false
  const loaded=maps.ready.then(()=>{ready=true})
  for(const [i,{texture,ready}] of requests.entries()){
   assert.equal(texture.colorSpace,i%3?T.NoColorSpace:T.SRGBColorSpace)
   assert.equal(texture.wrapS,T.RepeatWrapping)
   assert.equal(texture.wrapT,T.RepeatWrapping)
   if(i!==requests.length-1)ready(texture)
  }
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(ready,false)
  requests.at(-1).ready(requests.at(-1).texture)
  await loaded
  assert.equal(ready,true)
  const shader={...T.ShaderLib.standard}
  maps.road.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/lanePos = position/)
  assert.match(shader.fragmentShader,/totalEmissiveRadiance .*glimmer/)
  assert.equal(maps.steel.metalnessMap,maps.steel.roughnessMap)
  const metal={...T.ShaderLib.standard}
  maps.steel.onBeforeCompile(metal)
  assert.match(metal.vertexShader,/vMetalnessMapUv = plateUV/)
  let disposed=0
  for(const {texture} of requests)texture.addEventListener('dispose',()=>disposed++)
  maps.discard()
  assert.equal(disposed,12)
  console.log('Grove',high?'fine':'lite',total,'bytes, 12 maps OK')
 }
 assert.deepEqual(readdirSync('dist/grove').sort(),[...expected].sort())
}finally{T.TextureLoader.prototype.load=load}
