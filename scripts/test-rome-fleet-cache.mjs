import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {setImmediate as tick} from 'node:timers/promises'
import {getEventListeners} from 'node:events'
import {readFileSync} from 'node:fs'
import {createFleetCache} from '../src/lib/crossing/rome-fleet-cache.ts'

const bucket=new Map(),network=[]
let truncated=false,hold=false,connections=[]
globalThis.caches={async open(name){
 assert.match(name,/^camera-mia-garage-/)
 return {
  async keys(url){return bucket.has(url)?[url]:[]},
  async match(url){return bucket.get(url)?.clone()},
  async put(url,r){bucket.set(url,r)},
  async delete(url){return bucket.delete(url)}
 }
}}
globalThis.fetch=async (url,{signal,priority,cache})=>{
 assert.equal(cache,'force-cache')
 assert.match(url,/\?cm=garage-/)
 network.push([url.split('?')[0],priority])
 const stream=new ReadableStream({
  start(c){
   c.enqueue(new Uint8Array([0,1]))
   const release=()=>{if(!signal.aborted){if(!truncated)c.enqueue(new Uint8Array([2,3]));c.close()}}
   connections.push({signal,release})
   if(!hold)release()
  }
 })
 return new Response(stream)
}
const reset=()=>{network.length=0;connections=[];bucket.clear();hold=truncated=false}
const store=()=>createFleetCache('/g/')
const [dodge,panda,sv]=['dodge','panda','sv'].map(path=>({path,size:4}))
const hooks=registerHooks({resolve(n,ctx,next){return next(['./rome-fleet-cache','../base'].includes(n)?n+'.ts':n,ctx)}})
const {preloadFleet}=await import('../src/lib/crossing/rome-fleet.ts').finally(()=>hooks.deregister())
assert.equal(network.length,0,'no requests at module import')
const start=new AbortController()
hold=true
const preload=preloadFleet(start.signal)
await tick()
assert.deepEqual(network,[['/camera-mia/crossing/garage/compact/v2/dodge.glb','low']])
start.abort();await preload
assert(connections[0].signal.aborted)

// WebKit can cancel the first GET before it delivers pagehide to the tab.
{
 const owner=new AbortController(),native=globalThis.fetch
 const attempts=[]
 globalThis.fetch=async url=>{
  attempts.push(url)
  if(attempts.length===1)setImmediate(()=>owner.abort())
  throw new TypeError('Load request cancelled')
 }
 try{await store().warm([dodge,panda,sv],owner.signal)}
 finally{globalThis.fetch=native}
 assert.equal(attempts.length,1,'no more car GETs between cancellation and pagehide')
 assert.equal(getEventListeners(owner.signal,'abort').length,0)
 console.log('PASS · fleet stops between a cancelled GET and pagehide')
}

// A transient failure in a live page should neither retry the same file
// nor prevent the visitor from immediately choosing another vehicle.
reset()
{
 const native=globalThis.fetch,attempts=[],api=store()
 globalThis.fetch=async (url,options)=>{
  attempts.push([url.split('?')[0],options.priority])
  if(attempts.length===1)throw new TypeError('Connection interrupted')
  return native(url,options)
 }
 try{
  const work=api.warm([dodge,panda],new AbortController().signal)
  await tick()
  await api.foreground(()=>api.read(sv))
  await work
  assert.deepEqual(attempts,[['/g/dodge','low'],['/g/sv','high'],['/g/panda','low']])
 }finally{globalThis.fetch=native}
 console.log('PASS · active car bypasses the background wait, next queued car follows')
}

reset()
{
 globalThis.document=Object.assign(new EventTarget(),{hidden:true})
 const api=store(),cancel=new AbortController()
 const hidden=api.warm([dodge],cancel.signal)
 await tick()
 assert.equal(getEventListeners(document,'visibilitychange').length,1)
 cancel.abort();await hidden
 assert.equal(getEventListeners(document,'visibilitychange').length,0)
 const next=api.warm([panda],new AbortController().signal)
 await tick()
 assert.equal(network.length,0)
 let release
 const active=api.foreground(()=>new Promise(resolve=>{release=resolve}))
 document.hidden=false
 document.dispatchEvent(new Event('visibilitychange'))
 await tick()
 assert.equal(network.length,0)
 release();await active;await next
 assert.deepEqual(network,[['/g/panda','low']])
 assert.equal(getEventListeners(document,'visibilitychange').length,0)
 delete globalThis.document
 console.log('PASS · hidden fleet paused, abort clean, active player has priority on return')
}

reset()
{
 const api=store(),cancel=new AbortController()
 hold=true
 const bg=api.warm([dodge,panda],cancel.signal)
 await tick()
 const progress=[]
 const selected=api.foreground(()=>api.read(dodge,undefined,n=>progress.push(n)))
 assert.deepEqual(progress,[2])
 assert.equal(network.length,1)
 // Do not cancel a shared fetch when its preload owner goes away.
 cancel.abort();await bg
 assert(!connections[0].signal.aborted)
 connections[0].release()
 assert.deepEqual([...await selected],[0,1,2,3])
 assert.deepEqual(progress,[2,4])
 assert.equal(network.length,1)
 await store().warm([dodge],new AbortController().signal)
 await store().read(dodge)
 assert.equal(network.length,1,'persistent cache reused after reload')
 await api.drop([dodge])
 assert.equal(bucket.size,0)
}

reset()
{
 const api=store()
 hold=true
 const bg=api.warm([dodge,panda,sv],new AbortController().signal)
 await tick()
 const selected=api.foreground(()=>api.read(sv))
 await tick()
 assert.deepEqual(network,[['/g/dodge','low'],['/g/sv','high']])
 connections[0].release()
 await tick()
 assert.equal(network.length,2,'other background work paused')
 connections[1].release();await selected;await tick()
 assert.deepEqual(network.at(-1),['/g/panda','low'])
 connections[2].release();await bg
 assert.equal(network.length,3,'selected asset not downloaded twice')
}

reset()
{
 const api=store(),a=new AbortController()
 hold=true
 const req=api.read(dodge,a.signal)
 await tick();a.abort()
 await assert.rejects(req,{name:'AbortError'})
 assert(connections[0].signal.aborted)
 hold=false;truncated=true
 await assert.rejects(api.read(dodge),/Incomplete/)
 assert.equal(bucket.size,0)
 truncated=false
 await api.read(dodge)
 assert.equal(bucket.size,1)
}

// CacheStorage can be much slower than the network. A foreground player
// must be able to parse the car immediately while warm writes stay serial.
for(const mode of ['shared','full','discard','direct','leave']){
 reset()
 const entered=Promise.withResolvers(),disk=Promise.withResolvers()
 const events=[]
 globalThis.caches={async open(){return {
  async keys(){return []},
  async match(){},
  async put(key,res){
   events.push('put')
   assert.equal(res.headers.get('Content-Length'),'4')
   entered.resolve()
   await disk.promise
   if(mode==='full')throw Error('QuotaExceededError')
   assert.deepEqual([...new Uint8Array(await res.arrayBuffer())],[0,1,2,3])
   events.push('stored')
  },
  async delete(){events.push('deleted')}
 }}}
 const api=store(),owner=new AbortController()
 const work=mode==='direct'?api.read(dodge):api.warm(mode==='shared'?[dodge,panda]:[dodge],owner.signal)
 await entered.promise
 if(mode==='leave'){owner.abort();await work}
 let ready
 const a=api.foreground(()=>api.read(dodge)).then(data=>{ready=data;return data})
 await tick()
 assert(ready,'player waited for a cache write')
 assert.deepEqual([...ready],[0,1,2,3])
 assert.equal(network.length,1)
 const other=await api.read(dodge)
 assert.equal(other,ready)
 assert.deepEqual(events,['put'])
 const deleting=mode==='discard'?api.drop([dodge]):undefined
 await tick()
 assert.deepEqual(events,['put'])
 disk.resolve()
 await Promise.all([a,work,deleting])
 await tick()
 if(mode==='shared')assert.deepEqual(events,['put','stored','put','stored'])
 if(mode==='discard')assert.deepEqual(events,['put','stored','deleted'])
 if(mode==='full')assert.equal(await api.read(dodge),ready)
 assert.equal(network.length,mode==='shared'?2:1)
 assert.equal(getEventListeners(owner.signal,'abort').length,0)
}
console.log('PASS · immediate foreground data during serial writes, one GET, disk quota and discard after delivery')

reset()
{
 const path='compact/twingo.glb'
 const original=readFileSync('public/crossing/garage/'+path)
 const stale=Buffer.from(original)
 stale.writeUInt32LE(0,8)
 const part={path,size:stale.length}
 let downloads=0,deleted=0,writes=0
 globalThis.caches={async open(){return {
  async match(){return new Response(stale)},
  async delete(){deleted++},
  async put(key,response){
   const reader=response.body.getReader()
   let offset=0
   for(;;){
    const {value,done}=await reader.read()
    if(done)break
    assert(value.length<=256*1024)
    assert(original.subarray(offset,offset+value.length).equals(value))
    offset+=value.length
   }
   assert.equal(original.length,offset)
   writes++
  }
 }}}
 const native=globalThis.fetch
 globalThis.fetch=async()=>new Response(++downloads===1?stale:original)
 const api=store()
 await assert.rejects(api.read(part),/Incomplete/)
 assert.equal(writes,0)
 assert(original.equals(await api.read(part,undefined,undefined,true)))
 assert.deepEqual({downloads,deleted,writes},{downloads:2,deleted:2,writes:1})
 globalThis.fetch=native
}
console.log('PASS · invalid same-length GLB rejected before delivery, repaired cache matches Twingo byte for byte')

reset()
{
 globalThis.caches={async open(){throw Error('disabled')}}
 const api=store()
 await api.warm([dodge,panda],new AbortController().signal)
 assert.deepEqual([...await api.read(dodge)],[0,1,2,3])
 assert.equal(network.length,2)
}
console.log('PASS · lazy Dodge-first preload, priority, shared progress, abort, retry, disk and private-mode fallback')

// A stale byte count would reject an otherwise valid replacement at runtime.
const files=[]
globalThis.fetch=async(url,{priority})=>{
 const path=new URL(url,'https://example.test').pathname
 assert.equal(priority,'low')
 assert(path.startsWith('/camera-mia/crossing/garage/compact/'))
 const data=readFileSync('public/'+path.slice('/camera-mia/'.length))
 assert.equal(data.readUInt32LE(8),data.byteLength)
 assert(data.length<=9*1024*1024)
 const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
 for(const tag of ['FL','FR','RL','RR'])assert(json.nodes.some(n=>n.name==='Wheel'+tag))
 files.push([path,data.byteLength])
 return new Response(data)
}
await preloadFleet(new AbortController().signal)
assert.equal(new Set(files.map(([path])=>path)).size,5)
assert(files.reduce((sum,[,bytes])=>sum+bytes,0)<=25*1024*1024)
assert.equal(files.length,5)
assert.equal(bucket.size,5,'cache accepted all exact GLB byte counts')
console.log('PASS · five compact models, intact wheel nodes and bounded downloads')
