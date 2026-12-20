import {sceneFetch} from './scene-fetch'
import {readSceneGLB} from './scene-glb'
import {base} from '../base'

export const flightNames=['godzilla.glb','liberty.glb','roar.wav','prison-song.mp3'] as const

// The cinema exit commits the next chapter. Transfer compressed audio and
// GLB bytes during the closing shot, leaving all decoders and GPU work
// to the flight scene. A pause must not expire or restart these reads.
export function flightFiles(){
 const controller=new AbortController(),{signal}=controller
 const queued=new Map<string,Promise<ArrayBuffer>>()
 async function download(file:string){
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
 function board(){
  for(const name of flightNames){
   if(queued.has(name))continue
   const pending=download(name)
   queued.set(name,pending)
   // An early error stays on the original promise for the flight loader.
   // Observe it now in case the user closes the game before that handoff.
   void pending.catch(()=>{})
  }
 }
 function read(file:string){
  const pending=queued.get(file)
  queued.delete(file)
  return pending??download(file)
 }
 function dispose(){controller.abort();queued.clear()}
 return {signal,board,read,dispose}
}
