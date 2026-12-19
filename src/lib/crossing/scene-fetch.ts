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
 let signal=owner,claimed=false,source:Response|undefined
 let forward:ReadableStreamDefaultController<Uint8Array>|undefined
 const prefix:Uint8Array[]=[]
 signal.addEventListener('abort',cancel,{once:true})
 let timer=setTimeout(cancel,18000)
 const release=()=>{
  if(pending.get(url)===claim)pending.delete(url)
  if(!claimed)prefix.length=0
 }
 const claim:Claim=async buyer=>{
  claimed=true
  release()
  // From here the foreground signal owns cancellation even if the room
  // is closed, the device goes into save-data mode or another level opens.
  signal.removeEventListener('abort',cancel)
  signal=buyer
  signal.addEventListener('abort',cancel,{once:true})
  // When the reader is already running, install the receiver synchronously.
  // Even a single await here could drop the last chunk or the close event.
  const response=source??await headers
  signal.throwIfAborted()
  if(!response.ok||!response.body)return response
  // The scene owns the original chunks. Don't tee the download or keep
  // draining a second branch when the active loader cancels its reader.
  return new Response(new ReadableStream<Uint8Array>({
   start(out){
    forward=out
    for(const chunk of prefix)out.enqueue(chunk)
    prefix.length=0
   },
   cancel(){forward=undefined;cancel()}
  }),response)
 }
 // Three's own URL loaders only use the browser cache. They never claim
 // a sceneFetch response, so don't retain model data for them in JS.
 const share=/\.(?:glb|mp3|wav|opus|glb\.gz)$/.test(url)&&
  !/\/(?:orbit\/[^/]+|guest\/[^/]+|crossing\/night\/unwired(?:-lite)?)\.glb$/.test(url)
 const headers=fetch(url,{priority:'low',signal:network.signal})
 if(share){
  pending.set(url,claim)
  network.signal.addEventListener('abort',release,{once:true})
 }
 try{
  const response=await headers
  if(!response.ok){release();if(!claimed)await response.body?.cancel();return}
  if(!response.body){if(!claimed)await response.arrayBuffer();return}
  source=response
  const reader=response.body.getReader()
  let bytes=0
  for(;;){
   const chunk=await reader.read()
   if(chunk.done)break
   if(forward)forward.enqueue(chunk.value)
   else if(pending.get(url)===claim){
    bytes+=chunk.value.byteLength
    if(bytes>20*1024*1024)release()
    else prefix.push(chunk.value)
   }
   clearTimeout(timer);timer=setTimeout(cancel,18000)
  }
  forward?.close()
 }catch(error){
  forward?.error(error)
  throw error
 }finally{
  clearTimeout(timer)
  network.signal.removeEventListener('abort',release)
  signal.removeEventListener('abort',cancel)
  release()
 }
}
