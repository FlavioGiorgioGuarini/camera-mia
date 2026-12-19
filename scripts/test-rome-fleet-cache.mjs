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
