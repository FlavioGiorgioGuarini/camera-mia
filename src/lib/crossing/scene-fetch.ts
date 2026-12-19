// One background reader at a time. A scene can take its stream, including
// bytes already received, without another GET or decoding in the bedroom.
type Claim=(signal:AbortSignal)=>Promise<Response>
const pending=new Map<string,Claim>()
const requested=new Set<string>()

export async function sceneFetch(url:string,init:RequestInit&{signal:AbortSignal}){
 init.signal.throwIfAborted()
 requested.add(url)
 const claim=pending.get(url)
 if(claim&&init.cache!=='reload'){
  try{
   const response=await claim(init.signal)
   // A transfer can precede the speculative request's headers. Give the
   // scene its ordinary request only if that speculation failed transiently.
   if(![408,500,502,503,504].includes(response.status)||response.headers.has('Retry-After'))return response
   void response.body?.cancel().catch(()=>{})
  }catch(error){
   // The prefetch has its own stall timer. A cancelled scene, however,
   // must never start another transfer, even on a simultaneous timeout.
   if(!(error instanceof TypeError||error instanceof DOMException&&error.name==='AbortError'))throw error
  }
  init.signal.throwIfAborted()
 }
 return fetch(url,init)
}

export async function primeScene(url:string,owner:AbortSignal){
 if(owner.aborted||requested.has(url)||pending.has(url))return
 const network=new AbortController(),cancel=()=>network.abort()
 let signal=owner,claimed=false,spare:Response|undefined
 signal.addEventListener('abort',cancel,{once:true})
 let timer=setTimeout(cancel,18000)
 const release=()=>{
  if(pending.get(url)===claim)pending.delete(url)
  if(spare&&!claimed){
   void spare.body?.cancel().catch(()=>{})
   spare=undefined
  }
 }
 const claim:Claim=async buyer=>{
  claimed=true
  release()
  // From here the foreground signal owns cancellation even if the room
  // is closed, the device goes into save-data mode or another level opens.
  signal.removeEventListener('abort',cancel)
  signal=buyer
  signal.addEventListener('abort',cancel,{once:true})
  const response=await headers
  signal.throwIfAborted()
  return spare??response
 }
 // Skip the second branch for textures and the standalone car cache.
 const share=/\.(?:glb|mp3|wav|opus|glb\.gz)$/.test(url)
 const headers=fetch(url,{priority:'low',signal:network.signal})
 if(share){
  pending.set(url,claim)
  network.signal.addEventListener('abort',release,{once:true})
 }
 try{
  const response=await headers
  if(!response.ok){release();if(!claimed)await response.body?.cancel();return}
  if(!response.body){if(!claimed)await response.arrayBuffer();return}
  // Each response is shared at most once. Never retain prefetched bytes
  // after completion. The browser handles subsequent ordinary cache hits.
  if(share)spare=response.clone()
  const reader=response.body.getReader()
  let bytes=0
  for(;;){
   const chunk=await reader.read()
   if(chunk.done)break
   bytes+=chunk.value.byteLength
   if(!claimed&&spare&&bytes>20*1024*1024)release()
   clearTimeout(timer);timer=setTimeout(cancel,18000)
  }
 }finally{
  clearTimeout(timer)
  network.signal.removeEventListener('abort',release)
  signal.removeEventListener('abort',cancel)
  release()
 }
}
