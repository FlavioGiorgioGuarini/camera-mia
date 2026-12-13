import {strict as assert} from 'node:assert'
import {portion,prepare} from '../src/lib/crossing/staging.ts'

// Deterministic work slices, including an oversized step and a canceled load.
let clock=0,events=[]
function* build(){
 try{
  for(const time of [2,3,7,1]){events.push(time);clock+=time;yield}
 }finally{events.push('closed')}
}
const steps=build()
assert.equal(portion(steps,5,()=>clock),false)
assert.deepEqual(events,[2,3])
assert.equal(portion(steps,5,()=>clock),false)
assert.deepEqual(events,[2,3,7])
assert.equal(portion(steps,5,()=>clock),true)
assert.deepEqual(events,[2,3,7,1,'closed'])
let active=true,closed=false
function* loading(){
 try{while(active)yield}
 finally{closed=true}
}
const task=prepare(loading(),()=>active)
active=false
assert.equal(await task,false)
assert.equal(closed,true)
events=[]
assert.equal(await prepare(build(),()=>true),true)
assert.deepEqual(events,[2,3,7,1,'closed'])
