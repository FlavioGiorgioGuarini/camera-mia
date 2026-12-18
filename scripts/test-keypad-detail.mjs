import assert from 'node:assert/strict'
import {Texture} from 'three'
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
const calls=[]
const detail=keypadDetail(maps,async name=>{calls.push(name);return fake()})
for(const full of [false,true,false,true,false]){
 const count=full?16:2
 calls.length=0
 disposed=0
 await detail.focus(ready,full)
 await detail.focus(ready,full)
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
const before=race.focus(ready,true)
race.blur()
await before
assert.equal(attempts,0)
const first=race.focus(ready,true)
await ready
race.blur()
await race.focus(ready,false)
pending.resolve(fake())
await first
assert.equal(attempts,3)
assert.equal(opened-closed,1)
assert.equal(maps.get('1006_Base_color').image.width,512)
assert.equal(maps.get('1006_MR').image.width,4096)
race.blur()
assert.equal(opened,closed)
console.log('Keypad detail: 5 cycles, loss and re-entry during decode,',closed,'images closed')
