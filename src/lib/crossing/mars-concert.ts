import type {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from '../base.ts'
import {sceneFetch} from './scene-fetch.ts'
import {readSceneGLB} from './scene-glb.ts'

export type ConcertProp=(path:string,install:(model:Group)=>void)=>void

// The arrival and first contact play before the concert. Keep the queue
// local to this visit, even when the player restarts within the same game.
export function concert(owner?:AbortSignal){
 const queue:Array<()=>Promise<void>>=[]
 const stop=new AbortController(),loader=new GLTFLoader()
 function dispose(){
  queue.length=0
  stop.abort()
  owner?.removeEventListener('abort',dispose)
 }
 const add:ConcertProp=(path,install)=>queue.push(async()=>{
  const transfer=new AbortController(),cancel=()=>transfer.abort()
  stop.signal.addEventListener('abort',cancel,{once:true})
  const {signal}=transfer
  let timer=setTimeout(cancel,18000)
  try{
   const response=await sceneFetch(base+path,{signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const bytes=await readSceneGLB(response,signal,()=>{
    clearTimeout(timer);timer=setTimeout(cancel,18000)
   })
   clearTimeout(timer)
   const {scene}=await loader.parseAsync(bytes,'')
   // Decoding embedded textures can finish after the player has left.
   if(!signal.aborted)install(scene)
  }catch(error){
   if(!stop.signal.aborted)console.warn('Mars concert',path,error)
  }finally{
   clearTimeout(timer)
   stop.signal.removeEventListener('abort',cancel)
  }
 })
 async function start(){
  if(owner?.aborted||stop.signal.aborted||!queue.length)return
  owner?.addEventListener('abort',dispose,{once:true})
  try{await Promise.all(queue.splice(0).map(load=>load()))}
  finally{owner?.removeEventListener('abort',dispose)}
 }
 return {add,start,dispose}
}
