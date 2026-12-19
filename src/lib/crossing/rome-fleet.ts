import {createFleetCache} from './rome-fleet-cache'
import * as T from 'three'
import {base} from '../base'

export type CarId='ferrari'|'diablo'|'dodge'|'panda'|'twingo'
export type Build={id:CarId;paint:number;tune:number}
// Garage values are game tuning references. Infinity is a label, never a physics input.
export const specs={
 ferrari:{name:'Ferrari Daytona SP3',base:340,cap:1020,paint:'#c5c6c7'},
 diablo:{name:'Lamborghini Diablo SV',base:325,cap:975,paint:'#83cd22'},
 dodge:{name:'Dodge Challenger SRT Hellcat',base:320,cap:960,paint:'#24262b'},
 panda:{name:'Fiat Panda II',base:160,cap:3000,paint:'#ffeec9'},
 twingo:{name:'Renault Twingo',base:150,cap:Infinity,paint:'#1982f7'}
} satisfies Record<CarId,{name:string;base:number;cap:number;paint:string}>
export const paints=['','#de2b35','#1557dd','#8dd91e','#ffc33d','#e3edf8']
export const fleet:CarId[]=['ferrari','diablo','dodge','panda','twingo']

export function readBuild(input:unknown):Build|undefined{
 if(!input||typeof input!=='object')return
 const b=input as Partial<Build>
 if(!b.id||!fleet.includes(b.id))return
 const index=(n:unknown,max:number)=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max?Number(n):0
 return {id:b.id,paint:index(b.paint,paints.length-1),tune:index(b.tune,2)}
}

const native=new WeakMap<T.MeshStandardMaterial,T.Color>()
export function respray(root:T.Group,build:Build){
 const name=build.id==='diablo'?'Body':build.id==='twingo'?'Twingo-RigPaint':'carpaint'
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]){
   if(!(mat instanceof T.MeshStandardMaterial)||mat.name.toLowerCase()!==name.toLowerCase())continue
   if(!native.has(mat))native.set(mat,mat.color.clone())
   if(build.paint)mat.color.set(paints[build.paint])
   else mat.color.copy(native.get(mat)!)
  }
 })
}
export function freeCar(root:T.Group){
 root.removeFromParent()
 const resources=new Set<T.BufferGeometry|T.Material|T.Texture>()
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh||obj instanceof T.Line||obj instanceof T.Sprite||obj instanceof T.Points))return
  if(!(obj instanceof T.Sprite))resources.add(obj.geometry)
  for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){
   if(resources.has(m))continue
   resources.add(m)
   for(const [key,value] of Object.entries(m))if(key!=='envMap'&&value instanceof T.Texture)resources.add(value)
  }
 })
 for(const r of resources){
  if(r instanceof T.Texture&&typeof ImageBitmap!=='undefined'&&r.image instanceof ImageBitmap)r.image.close()
  r.dispose()
 }
}
const dir=base+'crossing/garage/'
// Byte lengths from stat on public/crossing/garage, in download order.
// Update these when replacing a model. Each pair forms a single gzip stream.
const partSizes:Record<CarId,number[]>={
 ferrari:[48_000_000,28_615_937],dodge:[48_000_000,14_985_758],
 diablo:[15_214_308],panda:[42_082_256],twingo:[1_061_232]
}
type Progress=(received:number,total:number)=>void
// Background transfers and racing models are bounded on every platform.
// Only an explicit inspection on a high detail device needs the source GLB.
const compactSizes:Record<CarId,number>={
 dodge:8_641_244,ferrari:9_370_876,panda:2_836_708,diablo:3_896_004,twingo:1_061_224
}
function parts(id:CarId,original=false){
 if(!original){
  // Keep old tabs and existing CacheStorage entries usable. Only revised
  // meshes move to a new URL, without invalidating the other three cars.
  const dir=id==='dodge'||id==='ferrari'?'compact/v2/':'compact/'
  return [{path:dir+id+'.glb',size:compactSizes[id]}]
 }
 const sizes=partSizes[id]
 return sizes.map((size,i)=>({path:sizes.length===1?id+'.glb':'full-'+id+'.glb.gz.part0'+(i+1),size}))
}
let store:ReturnType<typeof createFleetCache>|undefined
function binaries(){return store??=createFleetCache(dir)}
export function preloadFleet(signal:AbortSignal){
 const order:CarId[]=['dodge','diablo','twingo','panda','ferrari']
 return binaries().warm(order.flatMap(id=>parts(id)),signal)
}
async function trackedBytes(id:CarId,list:ReturnType<typeof parts>,signal?:AbortSignal,report?:Progress){
 const total=list.reduce((sum,p)=>sum+p.size,0),storage=binaries()
 signal?.throwIfAborted()
 report?.(0,total)
 const first=await storage.read(list[0],signal,n=>report?.(n,total))
 if(list.length===1)return first.buffer
 signal?.throwIfAborted()
 // Feed the two compressed parts into one decoder. Never cache or join the
 // full expanded GLBs. Byte lengths match the GLB headers and gzip ISIZE.
 const data=new Uint8Array(id==='ferrari'?177_435_208:107_762_988)
 const stream=new DecompressionStream('gzip'),writer=stream.writable.getWriter()
 let written=0
 const sink=new WritableStream<Uint8Array>({
  write(chunk){data.set(chunk,written);written+=chunk.byteLength}
 })
 async function expand(){
  try{
   await writer.write(first)
   const next=await storage.read(list[1],signal,n=>report?.(list[0].size+n,total))
   await writer.write(next);await writer.close()
  }catch(error){
   await writer.abort(error).catch(()=>{})
   throw error
  }
 }
 await Promise.all([stream.readable.pipeTo(sink,{signal}),expand()])
 if(written!==data.length)throw Error('Incomplete GLB '+id)
 return data.buffer
}
export async function loadModel(id:CarId,signal?:AbortSignal,report?:Progress,original=false){
 if(!fleet.includes(id))throw Error('Unavailable vehicle')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const list=parts(id,original)
 const data=await binaries().foreground(()=>trackedBytes(id,list,signal,report))
 signal?.throwIfAborted()
 const view=new DataView(data)
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==data.byteLength){
  await binaries().drop(list)
  throw Error('Incomplete GLB '+id)
 }
 const {scene}=await new GLTFLoader().parseAsync(data,'')
 if(signal?.aborted){freeCar(scene);signal.throwIfAborted()}
 return scene
}
