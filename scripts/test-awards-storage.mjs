// Run with Node 24+. Reproduce two tabs writing the same slot before either
// receives a storage event. A refresh must see the union, even with no new play.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'

const src=readFileSync(new URL('../src/lib/awards-game.ts',import.meta.url),'utf8')
const url='data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(src)).toString('base64')
const slot='cm.trophies.2'
let disk=null,writes=0,quota=false
async function tab(key){
 globalThis.window=new EventTarget()
 window.localStorage={
  getItem:k=>k===slot?disk:null,
  setItem(k,v){
   assert.equal(k,slot)
   if(quota)throw Error('quota')
   disk=v;writes++
  }
 }
 return import(url+'#'+key)
}
const bits=g=>g.progress().slice(108,111)
function storage(newValue){
 window.dispatchEvent(Object.assign(new Event('storage'),{key:slot,newValue}))
}
const first=await tab('car')
assert(first.award('diablo'))
assert.deepEqual(bits(first),[false,true,true])
const car=disk
disk=null
const other=await tab('bridge')
assert(other.award('above'))
const bridge=disk
disk=car
writes=0
storage(car)
assert.deepEqual(bits(other),[true,true,true])
assert.equal(writes,1,'Merged unlocks were visible in memory but never saved')
const both=disk
const earlier=JSON.parse(car)
earlier.earned.caffeine=1
// A delayed event may concern an older snapshot, while disk already has more.
storage(JSON.stringify(earlier))
assert.equal(other.states()[109].earnedAt,1)
assert.equal(writes,2)
for(const v of [car,bridge,both,disk,'{',null])storage(v)
assert.equal(writes,2,'Duplicate or reordered events caused writeback churn')
const reloaded=await tab('refresh')
assert.deepEqual(bits(reloaded),[true,true,true])
assert.equal(reloaded.states()[109].earnedAt,1)
for(const v of [null,'damaged']){
 disk=v
 storage(car)
 assert.equal(disk,v,'A stale event must never repair a cleared or malformed slot')
}
disk=bridge;quota=true
const full=await tab('quota')
assert.deepEqual(bits(full),[true,false,false])
storage(car)
assert.deepEqual(bits(full),[true,true,true])
assert.equal(disk,bridge)
console.log('PASS cross-tab durability, event ordering, earliest date, reload, no churn, deletion, invalid storage and quota')
