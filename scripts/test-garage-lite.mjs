// Node 25, local assets only. Real Three loaders, mixers and gzip streams.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {registerHooks} from 'node:module'
import {gunzipSync} from 'node:zlib'
import {setImmediate as yieldTask} from 'node:timers/promises'
import * as T from 'three'
import sharp from 'sharp'

const dest=fileURLToPath(new URL('../public/crossing/garage/',import.meta.url))
const source=process.argv[2]??dest
const assets=new Map()
function read(bytes){
 const n=bytes.readUInt32LE(12)
 const doc=JSON.parse(bytes.toString('utf8',20,n+20))
 function view(i){
  const block=doc.bufferViews[i],start=28+n+(block.byteOffset??0)
  return bytes.subarray(start,start+block.byteLength)
 }
 return {doc,view}
}
let added=0
for(const id of ['elevator','factory']){
 const full=id+'.glb',lite=id+'-lite.glb'+(id==='factory'?'.gz':'')
 const original=readFileSync(join(source,full)),compact=readFileSync(join(dest,lite))
 added+=compact.length
 assets.set(full,original);assets.set(lite,compact)
 const a=read(original),b=read(id==='factory'?gunzipSync(compact):compact)
 for(const key of ['nodes','meshes','animations','materials','accessors','samplers','scenes']){
  assert.deepEqual(b.doc[key],a.doc[key],id+' '+key)
 }
 const images=new Set(a.doc.images.map(img=>img.bufferView))
 for(let i=0;i<a.doc.bufferViews.length;i++)if(!images.has(i))assert(a.view(i).equals(b.view(i)),id+' view '+i)
 let before=0,after=0
 for(const [i,t] of a.doc.textures.entries()){
  const reduced=b.doc.textures[i]
  assert.equal(t.source,reduced.extensions.EXT_texture_webp.source)
  assert.equal(t.sampler,reduced.sampler)
 }
 for(const i of images){
  const meta=await sharp(a.view(i)).metadata()
  const {info}=await sharp(b.view(i)).raw().toBuffer({resolveWithObject:true})
  const {width:w,height:h}=info
  assert(Math.max(w,h)<=512&&w<=meta.width&&h<=meta.height)
  assert(Math.abs(w*meta.height-h*meta.width)<=Math.max(meta.width,meta.height))
  // WebP can omit an all-opaque alpha channel on the cabin.
  if(meta.hasAlpha&&!(await sharp(a.view(i)).stats()).isOpaque)assert.equal(info.channels,4)
  before+=meta.width*meta.height
  after+=w*h
 }
 assert(after<before*.5)
 console.log(id,images.size,'maps, RGBA MiB',...[before,after].map(n=>(n/262144).toFixed(2)))
}
assert(added<4_000_000)
console.log(added,'bytes, geometry, material bindings and animations intact')

// Stub the shop surround only. No city build, DOM, GPU or remote requests.
const hook=registerHooks({resolve(id,context,next){
 if(id==='./rome-landing')return {url:'data:text/javascript,export const sill=6.3,landing=()=>({tick(){},dispose(){}})',shortCircuit:true}
 if(id.endsWith('.json')){
  const text=readFileSync(new URL(id,context.parentURL),'utf8')
  return {url:'data:text/javascript,export default '+encodeURIComponent(text),shortCircuit:true}
 }
 return next(id.startsWith('.')&&!/\.(ts|js)$/.test(id)?id+'.ts':id,context)
}})
const {garageArt}=await import('../src/lib/crossing/rome-garage-art.ts')
const {cabinFile}=await import('../src/lib/crossing/rome-lift.ts')
hook.deregister()
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
globalThis.document={createElement:()=>({getContext:()=>null})}
const nativeFetch=globalThis.fetch
const calls=[]
let fail='',unpack=false
globalThis.fetch=async input=>{
 const url=typeof input==='string'?input:input.url
 if(url.startsWith('blob:'))return nativeFetch(input)
 const name=url.split('/').pop()
 calls.push(name)
 assert(assets.has(name),url)
 if(name===fail){fail='';return new Response(null,{status:503})}
 const bytes=assets.get(name)
 return new Response(unpack&&name.endsWith('.gz')?gunzipSync(bytes):bytes)
}
async function wait(condition){
 const end=performance.now()+4000
 while(!condition()){
  assert(performance.now()<end,'timed out after '+calls.join(', '))
  await yieldTask()
 }
}
const world=high=>({high,scene:new T.Scene(),camera:new T.PerspectiveCamera()})
const cancelled=garageArt(world(false))
await wait(cancelled.cabin)
cancelled.dispose();cancelled.enter()
assert.deepEqual(calls,['elevator-lite.glb'])
for(const high of [false,true]){
 calls.length=0
 const cabin=high?'elevator.glb':'elevator-lite.glb'
 const floor=high?'factory.glb':'factory-lite.glb.gz'
 const w=world(high)
 if(!high)fail=cabin
 const art=garageArt(w,cabinFile(!high))
 if(!high){
  await wait(art.noCabin)
  art.recall()
 }
 await wait(art.cabin)
 assert.equal(art.cabinPercent(),100)
 art.dock(new T.Group(),1,1)
 assert.deepEqual(calls,high?[cabin]:[cabin,cabin])
 calls.length=0
 if(!high)fail=floor
 art.enter();art.enter()
 art.tick(0,2,0)
 if(!high){
  await wait(art.failed)
  assert(!art.ready())
  art.retry();art.retry()
 }
 await wait(art.ready)
 assert(!art.failed())
 assert.deepEqual(calls,high?[floor]:[floor,floor])
 const car=w.scene.getObjectByName('Elevator cabin')
 assert(car)
 const resources=new Set()
 car.traverse(o=>{
  if(!o.isMesh)return
  resources.add(o.geometry)
  for(const material of [o.material].flat()){
   resources.add(material)
   for(const value of Object.values(material))if(value?.isTexture)resources.add(value)
  }
 })
 const geometries=[...resources].filter(r=>r.isBufferGeometry).length
 const textures=[...resources].filter(r=>r.isTexture).length
 assert(geometries&&textures)
 const freed=new Set()
 for(const resource of resources)resource.addEventListener('dispose',()=>{
  assert(!freed.has(resource),'duplicate elevator resource release')
  freed.add(resource)
 })
 // The normal ride still shows the cabin up to the end of the tracking
 // shot. Reduced motion jumps straight to the showroom.
 if(!high){
  art.tick(5.55,2,1/60)
  assert(car.parent&&car.visible)
  assert.equal(freed.size,0)
 }
 art.tick(6.7,2,1/60)
 assert.equal(freed.size,resources.size,'showroom must release the departed cabin')
 assert.equal(car.parent,null)
 art.tick(120,2,1/60)
 art.dispose()
 console.log('PASS ·',cabin,'released once before inspection',{geometries,textures})
 assert.equal(w.scene.children.length,0)
}
unpack=true
const automatic=garageArt(world(false))
await wait(automatic.cabin)
automatic.enter()
await wait(automatic.ready)
automatic.dispose()
console.log('PASS · cancelled boarding, delayed factory, single retries after simulated 503s, gzip and CDN unpacking')
