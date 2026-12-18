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
async function bytes(path:string,signal?:AbortSignal){
 const res=await fetch(dir+path,{signal})
 if(!res.ok)throw Error(path+' HTTP '+res.status)
 return res.arrayBuffer()
}
async function inflate(id:CarId,signal?:AbortSignal){
 const parts=[]
 for(const n of [1,2])parts.push(await bytes('full-'+id+'.glb.gz.part0'+n,signal))
 const stream=new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).arrayBuffer()
}
export async function loadModel(id:CarId,signal?:AbortSignal){
 if(!fleet.includes(id))throw Error('Unavailable vehicle')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const split=id==='dodge'||id==='ferrari'
 const data=split?await inflate(id,signal):await bytes(id+'.glb',signal)
 signal?.throwIfAborted()
 const view=new DataView(data)
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==data.byteLength)throw Error('Incomplete GLB '+id)
 const {scene}=await new GLTFLoader().parseAsync(data,'')
 if(signal?.aborted){freeCar(scene);signal.throwIfAborted()}
 return scene
}
