// One background reader per URL. A scene can take its stream, including
// bytes already received, without another GET or decoding in the bedroom.
type Claim=(signal:AbortSignal)=>Promise<Response>
const pending=new Map<string,Claim>()
const requested=new Set<string>()

// On mobile, even an immediately repeated GET for a large GLB can go
// back to the network. Bridge the short interval between the last byte
// and the mirror opening. Only hold the entry assets, once, without
// copying the chunks or retaining a decoded model.
const recent=new Map<string,{size:number,take:(signal:AbortSignal)=>Response,drop:()=>void}>()
type Retention=boolean|{afterFlight:Set<()=>void>}
function offer(url:string,owner:AbortSignal,source:Response,chunks:Uint8Array[],size:number,retention:Retention){
 // The two rigs, score and roar total just under 18 MiB. Keep a single
 // shared limit, not a second cache, while the car queue is deferred.
 const afterFlight=typeof retention==='object'?retention.afterFlight:undefined
 const budget=(afterFlight?18:14)*1024*1024
 if(owner.aborted||source.status!==200||size<20||size>budget||
    /no-store|no-cache/i.test(source.headers.get('cache-control')??''))return
 let total=size
 for(const item of recent.values())total+=item.size
 for(const item of recent.values()){
  if(total<=budget)break
  total-=item.size;item.drop()
 }
 // Start the handoff window together. A slow model must not evict an
 // already finished track. A claim, exit or budget eviction still wins.
 let expiry:ReturnType<typeof setTimeout>|undefined
 function expire(){expiry=setTimeout(drop,12000)}
 if(afterFlight)afterFlight.add(expire)
 else expire()
 function drop(){
  afterFlight?.delete(expire)
  clearTimeout(expiry)
  owner.removeEventListener('abort',drop)
  recent.delete(url)
 }
 function take(signal:AbortSignal){
  drop()
  let i=0
  return new Response(new ReadableStream<Uint8Array>({
   pull(out){
    signal.throwIfAborted()
    out.enqueue(chunks[i++])
    if(i===chunks.length)out.close()
   }
  }),source)
 }
 recent.set(url,{size,take,drop})
 owner.addEventListener('abort',drop,{once:true})
}

export async function sceneFetch(url:string,init:RequestInit&{signal:AbortSignal}){
 init.signal.throwIfAborted()
 requested.add(url)
 const finished=recent.get(url)
 if(finished){
  if(!init.cache||init.cache==='default')return finished.take(init.signal)
  finished.drop()
 }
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

// Self-contained GLBs and terrain maps can use Three's normal decoders
// while claiming a matching transfer. External references need a base URL
// and must continue to use their regular loader instead.
export async function sceneAsset<T>(loader:{loadAsync:(url:string)=>Promise<T>},url:string,signal?:AbortSignal,abortable=false){
 signal?.throwIfAborted()
 requested.add(url)
 // Three's direct URL path cannot abort a download. Short-lived sets may
 // require cancellation even when no speculative request is pending.
 if(!signal||(!abortable&&!pending.has(url)&&!recent.has(url)))return loader.loadAsync(url)
 const response=await sceneFetch(url,{signal,priority:'high'})
 if(!response.ok)throw Error('Scene asset HTTP '+response.status+' '+url)
 const blob=await response.blob()
 signal.throwIfAborted()
 const local=URL.createObjectURL(blob)
 try{return await loader.loadAsync(local)}
 finally{URL.revokeObjectURL(local)}
}

export async function primeScene(url:string,owner:AbortSignal,entryAsset:Retention=false){
 if(owner.aborted||requested.has(url)||pending.has(url)||recent.has(url))return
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
 // Plain URL loaders only use the browser cache. Hold chunks for
 // sceneAsset and sceneFetch consumers, not for unclaimable models.
 const share=entryAsset||(/\.(?:glb|mp3|wav|opus|glb\.gz)$/.test(url)&&
  !/\/(?:orbit\/[^/]+|guest\/[^/]+|crossing\/night\/unwired(?:-lite)?)\.glb$/.test(url))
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
  if(entryAsset&&pending.get(url)===claim)offer(url,owner,response,prefix.splice(0),bytes,entryAsset)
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
