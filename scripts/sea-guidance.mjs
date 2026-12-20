import assert from 'node:assert/strict'
import {seaSignals} from '../src/lib/crossing/sea-guidance.ts'
import {ferry} from '../src/lib/crossing/ferry.ts'
import dialogue from '../src/lib/crossing/dialogue.json' with {type:'json'}

const [[start,end]]=dialogue
const listen=new Set(),seek=new Set(),answer=new Set()
for(const lang of 'ar en es fr he it ja ko pl pt-BR ru sw uk zh-Hans'.split(' ')){
 const copy=ferry(lang)
 const signal=seaSignals(lang,start,end+.38,copy.look)
 assert.equal(signal(0,false).cue,copy.look)
 assert.equal(signal(.4,false,true).cue,'')
 assert.equal(signal(1,false).cue,'')
 listen.add(signal(start,false).cue)
 seek.add(signal(8,false).cue)
 answer.add(copy.signals[0])
 if(lang==='it'){
  assert.equal(signal(start,false).cue,'Ascolta l’uomo')
  assert.equal(signal(8,false).cue,'Ora cerca la luce dell’altra barca')
 }
 assert.equal(signal(9.99,true).received,0)
 for(let n=0;n<=3;n++){
  const voyage=seaSignals(lang,start,end+.38,copy.look)
  for(const [i,t] of [10,20,30].entries()){
   voyage(t,i<n)
   assert(!voyage(t+.01,false).reply)
  }
  assert.equal(voyage(68,false).received,n)
 }
 for(const [index,t] of [10,20,30].entries()){
  const first=signal(t,true)
  assert(first.reply&&!first.cue)
  assert.equal(first.received,index+1)
  assert(!signal(t+.1,true).reply)
  assert(!signal(t+4.4,true).ready)
 }
 assert(!signal(40,true).ready)
 assert.equal(signal(68,false).received,3)
 const retry=seaSignals(lang,start,end+.38,copy.look)
 for(const t of [40,50,59]){
  assert(retry(t,false).ready)
  assert(retry(t+4.39,true).reply)
 }
}
for(const set of [listen,seek,answer])assert(set.size===14&&[...set].every(Boolean))
console.log('Sea · 14 languages, early replies, repeated presses and late calls')
