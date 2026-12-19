import {visibleAgain} from './background.ts'

// A job owns exactly one network body, even if the player reaches the car
// while preloading. The last departing reader cancels the transfer.
type Reader=(received:number)=>void
type Chunk=Uint8Array<ArrayBuffer>
type Job={controller:AbortController;readers:Set<Reader>;received:number;promise:Promise<Chunk>}
type Part={path:string;size:number}
const capacity=24*1024*1024
// Bump with the source models, including any same-size replacement.
const version='garage-117'

export function createFleetCache(dir:string){
 const jobs=new Map<string,Job>(),recent=new Map<string,Chunk>()
 const waiters=new Set<()=>void>()
 let used=0,players=0,disk:Promise<Cache|undefined>|undefined
 function open(){
  return disk??=(async()=>{
   try{return await globalThis.caches.open('camera-mia-'+version)}
   catch{return undefined} // private browsing or insecure context
  })()
 }
 function remember(path:string,data:Chunk){
  // When disk storage is unavailable, prefer the starting cars. Other
  // responses can still come from the browser's regular HTTP cache.
  if(data.byteLength<=9*1024*1024&&!recent.has(path)&&used+data.byteLength<=capacity){
   used+=data.byteLength;recent.set(path,data)
  }
 }
 const url=(path:string)=>dir+path+'?cm='+version
 async function transfer(part:Part,job:Job,low:boolean){
  const {path,size}=part,key=url(path),signal=job.controller.signal
  const cache=await open()
  signal.throwIfAborted()
  const cached=await cache?.match(key).catch(()=>undefined)
  if(cached){
   const buffer=await cached.arrayBuffer().catch(()=>undefined)
   signal.throwIfAborted()
   if(buffer?.byteLength===size)return new Uint8Array(buffer)
   await cache?.delete(key).catch(()=>{})
  }
  signal.throwIfAborted()
  const res=await fetch(key,{signal,priority:low?'low':'high',cache:'force-cache'})
  if(!res.ok||!res.body)throw Error(path+' HTTP '+res.status)
  const data=new Uint8Array(size)
  await res.body.pipeTo(new WritableStream<Uint8Array>({
   write(bytes){
    if(job.received+bytes.length>size)throw Error('Oversize '+path)
    data.set(bytes,job.received);job.received+=bytes.length
    for(const read of job.readers)read(job.received)
   }
  }),{signal})
  signal.throwIfAborted()
  if(job.received!==size)throw Error('Incomplete '+path)
  if(cache){
   try{
    await cache.put(key,new Response(data,{headers:{'Content-Length':String(size)}}))
    return data
   }catch{/* Disk full. Use the bounded fallback below. */}
  }
  remember(path,data)
  return data
 }
 async function read(part:Part,signal?:AbortSignal,progress?:Reader,low=false){
  signal?.throwIfAborted()
  const {path,size}=part,ready=recent.get(path)
  if(ready){progress?.(size);return ready}
  let pending=jobs.get(path)
  if(!pending){
   const controller=new AbortController(),readers=new Set<Reader>()
   const job:Job={controller,readers,received:0,promise:Promise.resolve().then(()=>transfer(part,job,low)).finally(()=>{
    if(jobs.get(path)===job)jobs.delete(path)
   })}
   pending=job;jobs.set(path,job)
  }
  const job=pending
  return new Promise<Chunk>((resolve,reject)=>{
   function leave(){
    signal?.removeEventListener('abort',cancel)
    job.readers.delete(reader)
   }
   function cancel(){
    leave()
    if(!job.readers.size&&jobs.get(path)===job){jobs.delete(path);job.controller.abort()}
    reject(signal?.reason)
   }
   // A listener per call. Callers are allowed to share a callback.
   const reader=(n:number)=>progress?.(n)
   job.readers.add(reader)
   signal?.addEventListener('abort',cancel,{once:true})
   job.promise.then(data=>{
    if(!job.readers.has(reader))return
    leave()
    if(job.received<size)reader(size)
    resolve(data)
   },error=>{leave();reject(error)})
   if(job.received)reader(job.received)
  })
 }
 async function foreground<T>(fn:()=>Promise<T>){
  players++
  try{return await fn()}
  finally{if(!--players)for(const resume of waiters)resume()}
 }
 function pause(signal:AbortSignal){
  return new Promise<void>(resolve=>{
   function resume(){
    waiters.delete(resume)
    signal.removeEventListener('abort',resume)
    resolve()
   }
   waiters.add(resume)
   signal.addEventListener('abort',resume,{once:true})
  })
 }
 async function warm(parts:Part[],signal:AbortSignal){
  if(signal.aborted)return
  const cache=await open()
  for(const part of parts){
   if(signal.aborted)return
   if(recent.has(part.path))continue
   // Cache hits on a warm visit need no buffer allocation or disk read.
   if(cache&&await cache.keys(url(part.path)).then(k=>k.length>0,()=>false))continue
   while(!signal.aborted&&(players||globalThis.document?.hidden)){
    if(players)await pause(signal)
    else await visibleAgain(signal)
   }
   if(signal.aborted)return
   try{await read(part,signal,undefined,true)}
   catch{/* Foreground loading can retry any failed part. */}
  }
 }
 async function drop(parts:Part[]){
  const cache=await open()
  for(const {path} of parts){
   used-=recent.get(path)?.byteLength??0;recent.delete(path)
   await cache?.delete(url(path)).catch(()=>{})
  }
 }
 return {read,warm,foreground,drop}
}
