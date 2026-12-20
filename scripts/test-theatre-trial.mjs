import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {earned,guardians,trial} from '../src/lib/crossing/theatre-trial.ts'
import {phrasesFor,encounters} from '../src/lib/crossing/cinema-duel.ts'
import {checkpointSlot,readVisit,slot,plusSlot,unlockNext} from '../src/lib/crossing/chapters.ts'

const file=readFileSync('public/crossing/pucci.glb')
assert.equal(file.readUInt32LE(8),file.length)
const model=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
assert.match(model.asset.copyright,/Solidusstwoodan/)
assert.equal(model.images.length,3)
assert.equal(model.meshes.length,3)
const clip=model.animations[0]
for(const name of ['Head','Jaw','Left arm','Right elbow','Cloth_Left_2']){
 const channel=clip.channels.find(c=>model.nodes[c.target.node].name===name)
 assert(channel,name)
 const sampler=clip.samplers[channel.sampler]
 assert.equal(model.accessors[sampler.input].max[0],10)
}
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
assert.equal(checkpointSlot({chapter:9}),slot)
assert.equal(checkpointSlot(readVisit('{"chapter":3,"cycle":5}')),plusSlot)
assert.equal(checkpointSlot(readVisit('{"chapter":3,"cycle":500}')),slot)
for(let n=0;n<24;n++){
 const done=Math.floor(n/3)+(n===23?1:0)
 assert.equal(earned(n),done)
 assert.equal(guardians(n,{}),done)
 assert.equal(guardians(n,{wardens:8}),done)
 if(done)assert.equal(guardians(n,{wardens:done-1}),done-1)
}
for(let cycle=0;cycle<9;cycle++){
 assert.equal(unlockNext(cycle),Math.min(8,cycle+1))
 for(const [i,t] of encounters.entries())assert.equal(phrasesFor(i,cycle).length,t[1].length+(cycle?3:0))
 for(let i=0;i<8;i++){
  const sounds=[]
  const duel=trial(i,cycle,false,e=>sounds.push(e))
  const phases=new Set()
  let complete=false
  for(let n=0;n<4000&&!complete;n++){
   const a=duel.frame
   phases.add(a.phase)
   complete=duel.advance(.05,a.step==='wind'?a.side:a.step==='strike'?0:undefined)
  }
  assert(complete)
  assert.equal(phases.size,(i===7?3:1)+(cycle?3:0))
  assert.equal(sounds.at(-1),'victory')
  assert(!sounds.includes('hurt'))
 }
}
assert.equal(unlockNext(0),8)
const d=trial(7,8,false,()=>{})
d.advance(7)
d.advance(3)
assert(!d.frame.shield);assert.equal(d.frame.hearts,3)
for(let j=0;j<3;j++){d.advance(1);d.advance(3)}
assert.equal(d.frame.step,'loss')
d.advance(2)
assert.equal(d.frame.hearts,3);assert.equal(d.frame.shield,true)
console.log('PASS · 72 duels, legacy saves, retries, protection, 189 cinema variants and NG+ cap')
