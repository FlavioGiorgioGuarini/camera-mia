import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {earned,guardians,trial} from '../src/lib/crossing/theatre-trial.ts'
import {phrase} from '../src/lib/crossing/theatre-phrases.ts'
import {omens} from '../src/lib/crossing/theatre-omens.ts'
import {beast} from '../src/lib/crossing/theatre-beasts.ts'
import {release} from '../src/lib/crossing/scene-release.ts'
import {phrasesFor,encounters} from '../src/lib/crossing/cinema-duel.ts'
import {checkpointSlot,readVisit,slot,plusSlot} from '../src/lib/crossing/chapters.ts'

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
assert.equal(checkpointSlot(readVisit('{"chapter":3,"cycle":500}')),plusSlot)
for(let n=0;n<24;n++){
 const done=Math.floor(n/3)+(n===23?1:0)
 assert.equal(earned(n),done)
 assert.equal(guardians(n,{}),done)
 assert.equal(guardians(n,{wardens:8}),done)
 if(done)assert.equal(guardians(n,{wardens:done-1}),done-1)
}
for(let cycle=0;cycle<9;cycle++){

 for(const [i,t] of encounters.entries())assert.equal(phrasesFor(i,cycle).length,t[1].length+(cycle&&(i<17||i===20)?3:0))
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

const d=trial(7,8,false,()=>{})
d.advance(7)
d.advance(3)
assert(!d.frame.shield);assert.equal(d.frame.hearts,3)
for(let j=0;j<3;j++){d.advance(1);d.advance(3)}
assert.equal(d.frame.step,'loss')
d.advance(2)
assert.equal(d.frame.hearts,3);assert.equal(d.frame.shield,true)
console.log('PASS · 72 duels, legacy saves, retries, protection, 189 cinema variants and NG+ cap')

// Keep the encounter clock on the score without pulling the audio bank
// into the trial's dependency graph. Each pass gets at least two cues.
const scores=readFileSync('src/lib/crossing/encore.ts','utf8').split(' theatre:[')[1].split(' cinema:[')[0]
const tempos=Array.from(scores.matchAll(/\[(\d+),\d+,'/g),match=>Number(match[1]))
assert.equal(tempos.length,24)
const parts=new Set()
let starts=0
for(let id=0;id<8;id++){
 const original=id===7?3:1
 for(let late=1;late<=3;late++){
  const phase=original+late-1
  assert.equal(trial(id,0,false,()=>{},phase).frame.extra,0)
  const beats=[],bpm=tempos[id*3+late-1]
  for(let pass=0;pass<2;pass++){
   for(let index=0;index<3;index++){
    const cue=phrase(id,late,1,false,pass,index,0,false)
    assert([2,3].includes(cue.length))
    beats.push([cue.gesture,cue.side,cue.interval])
    if(index+1===cue.length)break
   }
  }
  parts.add(JSON.stringify(beats))
  for(const cycle of [1,2,3,4,5,6,7,8,9,212])for(const assist of [true,false]){
   const game=trial(id,cycle,assist,()=>{},phase)
   assert.equal(game.frame.step,'evolve')
   const rig=beast(id,false)
   const effect=omens(id,0xff8040,cycle===8,assist,cycle)
   const move=()=>{
    const a=game.frame
    rig.pose(2,a.u,0,0,0,-a.side)
    effect.tick(a,rig.chest)
    assert(effect.mesh.visible)
    assert(effect.mesh.instanceMatrix.array.every(Number.isFinite))
    rig.root.updateMatrixWorld()
    assert(rig.chest.matrixWorld.elements.every(Number.isFinite))
   }
   game.advance(.44);move()
   game.advance(3)
   assert.equal(game.frame.step,'wind')
   const first=game.frame
   for(let i=0;i<3;i++){
    const a=game.frame
    assert.equal(a.chain,i)
    assert([-1,1].includes(a.side)&&[0,1,2].includes(a.gesture))
    game.advance(.2,a.side);move()
    const span=.2/game.frame.u
    assert(span>=(assist?1.06:.68)-1e-8)
    assert(Math.abs(span*bpm/30-Math.round(span*bpm/30))<1e-7)
    assert.equal(game.frame.side,a.side)
    game.advance(3)
    if(game.frame.step==='strike')break
   }
   assert.equal(game.frame.step,'strike')
   effect.tick(game.frame,rig.chest)
   assert(!effect.mesh.visible)
   // Miss the counter, die, and retry this very form on its first cue.
   for(let step=0;step<12&&game.frame.step!=='loss';step++)game.advance(4)
   assert.equal(game.frame.step,'loss')
   game.advance(4);game.advance(4)
   assert.deepEqual(game.frame,{...first,retry:true})
   release(effect.mesh,rig.root)
   starts++
  }
 }
}
assert.equal(parts.size,24)
console.log('PASS · Theatre counterpoint',starts,'recoveries, 24 distinct scores, rig transforms, assist and cue windows')
