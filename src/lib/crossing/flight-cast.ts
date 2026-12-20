import {sceneFetch} from './scene-fetch'
import {readSceneGLB} from './scene-glb'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from '../base'
import {liberty} from './flight-liberty'
import {godzilla} from './flight-godzilla'
import {flightAudio} from './flight-audio'
import {glow} from './flight-world'
import type {World} from './api'

function closeImage(texture:T.Texture){
 const image=texture.image
 if(typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap)image.close()
}

export function cast(w:World,boss:T.Group,pedestal:T.Group,map:T.Texture){
 const controller=new AbortController(),{signal}=controller
 const textures=new Set<T.Texture>()
 const loader=new GLTFLoader()
 let king:ReturnType<typeof godzilla>|undefined,statue:ReturnType<typeof liberty>|undefined
 let mix:Awaited<ReturnType<typeof flightAudio>>
 async function read(file:string){
  const url=base+'crossing/flight/'+file
  for(let attempt=0;;attempt++){
   signal.throwIfAborted()
   const request=new AbortController(),cancel=()=>request.abort()
   signal.addEventListener('abort',cancel,{once:true})
   // Bound inactivity rather than total time on a slow link. A stall in
   // one file must not discard the other rigs or the decoded soundtrack.
   let timer=setTimeout(cancel,18000),retry=true
   function progress(){
    clearTimeout(timer)
    timer=setTimeout(cancel,18000)
   }
   try{
    const response=await sceneFetch(url,{signal:request.signal,priority:'high',cache:attempt?'reload':'default'})
    if(!response.ok){
     retry=[408,500,502,503,504].includes(response.status)&&!response.headers.has('Retry-After')
     void response.body?.cancel().catch(()=>{})
     throw Error('New York '+response.status+' '+file)
    }
    if(file.endsWith('.glb'))return await readSceneGLB(response,request.signal,progress)
    if(!response.body)throw Error('Empty New York audio '+file)
    const audio=response.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({
     transform(chunk,out){if(chunk.byteLength)progress();out.enqueue(chunk)}
    }),{signal:request.signal})
    return await new Response(audio).arrayBuffer()
   }catch(error){
    if(signal.aborted||attempt||!retry)throw error
   }finally{
    clearTimeout(timer)
    signal.removeEventListener('abort',cancel)
   }
  }
 }
 async function rig(file:string,place:(model:T.Group,clips:T.AnimationClip[])=>void){
  const bytes=await read(file)
  if(signal.aborted)return
  const gltf=await loader.parseAsync(bytes,'')
  gltf.scene.traverse(obj=>{
   if(!(obj instanceof T.Mesh))return
   for(const material of Array.isArray(obj.material)?obj.material:[obj.material]){
    for(const entry of Object.values(material)){
     if(!(entry instanceof T.Texture))continue
     if(signal.aborted)closeImage(entry)
     else textures.add(entry)
    }
   }
  })
  if(!signal.aborted)place(gltf.scene,gltf.animations)
 }
 // Entry is atomic. The jet never starts flying through an empty level.
 const ready=Promise.all([
  rig('godzilla.glb',(model,clips)=>{
   king=godzilla(model,clips);boss.add(king.root)
  }),
  rig('liberty.glb',(model,clips)=>{
   statue=liberty(model,clips)
   pedestal.add(statue.root)
   statue.root.position.y=7;statue.root.scale.setScalar(17.6)
   statue.root.rotation.y=-.56
   const torch=statue.root.getObjectByName('Cupcake_Flame_Bn')
   if(torch)glow(torch,map,0xffbc53,0,0,0,.42,.71)
  }),
  flightAudio(w,read).then(audio=>{if(signal.aborted)audio?.dispose();else mix=audio})
 ]).then(()=>[...textures]).catch(error=>{
  if(signal.aborted)return []
  dispose()
  throw error
 })
 function dispose(){
  controller.abort()
  mix?.dispose();mix=undefined
  for(const entry of textures)closeImage(entry)
  textures.clear()
 }
 function pose(time:number){
  const power=mix?.power()??0
  king?.pose(time,w.reduced,power)
  if(pedestal.visible)statue?.pose(time,w.reduced)
  return power
 }
 return {ready,pose,dispose,roar:(second:boolean)=>mix?.roar(second),pause:()=>mix?.pause(),resume:()=>mix?.resume()}
}
