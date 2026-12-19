import assert from 'node:assert/strict'
import {Texture} from 'three'
import {statSync} from 'node:fs'
import {panelMaps} from '../src/lib/crossing/rome-keypad-sampling.ts'
import {keypadDetail} from '../src/lib/crossing/rome-keypad-detail.ts'

const maps=new Map(),initial=new Map()
let disposed=0,opened=0,closed=0
for(let n=1001;n<=1008;n++)for(const type of ['Base_color','MR']){
 const map=new Texture({width:512,height:512})
 map.addEventListener('dispose',()=>disposed++)
 maps.set(n+'_'+type,map)
 initial.set(map,map.source)
}
const fake=()=>{
 opened++
 let closedOnce=false
 return {width:4096,close(){assert.equal(closedOnce,false);closedOnce=true;closed++}}
}
const ready=Promise.resolve()
const labels=['1006_Base_color','1006_MR']
const requested=full=>new Map([...labels,...(full?maps.keys():[])].map(name=>[name,4096]))
const calls=[]
const detail=keypadDetail(maps,async name=>{calls.push(name);return fake()})
for(const full of [false,true,false,true,false]){
 const count=full?16:2
 calls.length=0
 disposed=0
 await detail.focus(ready,requested(full))
 await detail.focus(ready,requested(full))
 assert.equal(calls.length,count)
 assert.deepEqual(calls.slice(0,2),['1006_Base_color','1006_MR'])
 assert.equal(disposed,count)
 assert.equal(opened-closed,count)
 for(const name of calls)assert.equal(maps.get(name).image.width,4096)
 detail.blur()
 detail.blur()
 assert.equal(disposed,count*2)
 assert.equal(opened,closed)
 for(const map of maps.values())assert.equal(map.source,initial.get(map))
}
const pending=Promise.withResolvers()
let attempts=0
const race=keypadDetail(maps,async()=>{
 attempts++
 if(attempts===1)return pending.promise
 if(attempts===2)throw Error('offline')
 return fake()
})
const before=race.focus(ready,requested(true))
race.blur()
await before
assert.equal(attempts,0)
const first=race.focus(ready,requested(true))
await ready
race.blur()
await race.focus(ready,requested(false))
pending.resolve(fake())
await first
assert.equal(attempts,3)
assert.equal(opened-closed,1)
assert.equal(maps.get('1006_Base_color').image.width,512)
assert.equal(maps.get('1006_MR').image.width,4096)
race.blur()
assert.equal(opened,closed)
console.log('Keypad detail: 5 cycles, loss and re-entry during decode,',closed,'images closed')

assert.equal(panelMaps('high',0,1080).size,0)
for(const [profile,w,h] of [['cinematic',844,390],['cinematic',390,844],['high',1920,1080],['cinematic',1920,1080],['cinematic',3840,2160]]){
 const tiles=panelMaps(profile,w,h)
 let bytes=0,pixels=0
 const load=keypadDetail(maps,async(name,signal,edge)=>{
  assert(!signal.aborted)
  assert(!name.startsWith('1006_')&&!name.startsWith('1008_'))
  assert.equal(tiles.get(name),edge)
  assert(edge>512&&edge<=4096)
  pixels+=edge*edge
  bytes+=statSync(new URL('../public/crossing/garage/keypad-detail/'+name+'-'+edge+'.webp',import.meta.url)).size
  return {...fake(),width:edge}
 })
 await load.focus(ready,tiles)
 assert.equal(opened-closed,tiles.size)
 assert(pixels<=30*1024*1024&&bytes<6000000)
 if(h===2160)assert.equal(tiles.get('1002_Base_color'),4096)
 if(h===1080&&profile==='cinematic')assert.equal(tiles.get('1002_Base_color'),2048)
 if(profile==='high')assert(Math.max(...tiles.values())<=1024)
 load.blur()
 assert.equal(opened,closed)
 console.log(profile,w,h,tiles.size,bytes,pixels*4)
}
