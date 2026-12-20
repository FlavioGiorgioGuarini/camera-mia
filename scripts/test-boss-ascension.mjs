import assert from 'node:assert/strict'
import * as T from 'three'
import {ascension,reversalShot} from '../src/lib/crossing/ascension.ts'
import {beast} from '../src/lib/crossing/theatre-beasts.ts'
import {trial} from '../src/lib/crossing/theatre-trial.ts'
import {duel,encounters,phrasesFor} from '../src/lib/crossing/cinema-duel.ts'

const cycles=[0,1,7,8,212]
const movies=Array.from(encounters.keys())
const guards=Array.from({length:8},(_,i)=>i)
let count=0
function playFilm(id,cycle,assisted=false){
 const base=encounters[id][1].length
 const after=cycle>0&&(id<17||id===20)
 const total=base+(after?3:0),effects=[],seals=[],changes=[],trace=[]
 const update=duel(id,0,assisted,assisted,e=>effects.push(e),()=>assert.fail('wrong answer'),n=>seals.push(n),cycle)
 let f=update(0),last='',hush=0
 for(let k=0;k<2000&&f.phase!=='won';k++){
  if(last!==f.phase){
   trace.push([f.phase,f.time,f.expected,f.weapon])
   if(f.phase==='hush'){
    hush++
    assert.equal(f.round,base)
    assert.equal(f.revealed,base)
    assert.equal(seals.at(-1),base-1)
   }
   if(f.phase==='evolve'){
    changes.push(f.extra)
    assert.equal(f.revealed,base+f.extra)
   }
   if(f.phase!=='death')assert(!effects.includes('death'))
  }
  assert(f.revealed<=total&&f.revealed>=base)
  assert.equal(f.total,total)
  last=f.phase
  f=update(.086,f.phase==='wind'?f.expected:f.phase==='open'?0:undefined,true)
 }
 assert.equal(f.phase,'won')
 assert.equal(hush,after?1:0)
 assert.deepEqual(changes,after?[1,2,3]:[])
 assert.equal(effects.filter(k=>k==='death').length,1)
 assert.deepEqual(seals,Array.from({length:total-1},(_,i)=>i+1))
 for(const round of seals.slice(base-1)){
  const resume=duel(id,round,assisted,assisted,()=>{},()=>{},()=>{},cycle)(0)
  assert.equal(resume.round,round)
  assert.equal(resume.extra,round-base+1)
 }
 count++
 return trace
}
function playGuardian(id,cycle,assisted=false){
 const sounds=[],trace=[],forms=[],original=id===7?3:1
 const game=trial(id,cycle,assisted,k=>sounds.push(k))
 let hush=0,done=false
 for(let k=0;k<5000&&!done;k++){
  const s=game.frame
  if(k===0||s.u===0){
   trace.push([k,s.phase,s.step,s.side,s.chain])
   if(s.step==='hush'){
    hush++
    assert.equal(s.life,0)
    assert.equal(s.phase,original-1)
    assert.equal(s.extra,0)
   }
   if(s.step==='evolve'&&s.extra){
    forms.push(s.extra)
    const resumed=trial(id,cycle,assisted,()=>{},s.phase)
    assert.equal(resumed.frame.phase,s.phase)
    assert.equal(resumed.frame.extra,s.extra)
    assert.equal(resumed.frame.life,s.max)
   }
  }
  if(s.step!=='fall')assert(!sounds.includes('victory'))
  done=game.advance(.075,s.step==='wind'?s.side:s.step==='strike'?0:undefined)
 }
 assert(done)
 assert.equal(hush,cycle?1:0)
 assert.deepEqual(forms,cycle?[1,2,3]:[])
 assert(!sounds.includes('hurt'))
 assert.equal(sounds.filter(k=>k==='victory').length,1)
 assert.equal(game.frame.phase,original-1+(cycle?3:0))
 count++
 return trace
}
for(const assisted of [true,false]){
 for(const id of [...guards,...movies.map(x=>8+x)]){
  const run=id<8?cycle=>playGuardian(id,cycle,assisted):cycle=>playFilm(id-8,cycle,assisted)
  const [, , capped,more,infinite]=cycles.map(run)
  assert.deepEqual(more,capped)
  assert.deepEqual(infinite,capped)
 }
}
for(const cycle of cycles){
 const usher=movies.slice(17).reduce((a,id)=>a+phrasesFor(id,cycle).length,0)
 assert.equal(usher,18+(cycle?3:0))
}
for(const id of guards){
 const game=trial(id,7,false,()=>{},id===7?4:2)
 for(let i=0;i<30&&game.frame.step!=='loss';i++)game.advance(4)
 assert.equal(game.frame.step,'loss')
 game.advance(2)
 assert.equal(game.frame.extra,2)
 assert(game.frame.retry)
 assert.equal(game.frame.hearts,3)
}
for(const high of [false,true])for(const family of ['cinema','theatre','usher']){
 const total=family==='usher'?4:family==='theatre'?8:17
 for(let i=0;i<total;i++){
  const chest=family==='theatre'?beast(i,high).chest:new T.Group()
  const original=chest.children.length
  ascension(chest,family,i,0,high,false).dispose()
  assert.equal(chest.children.length,original)
  const change=ascension(chest,family,i,8,high,false)
  const root=chest.children.at(-1)
  const disposed=new Set(),geometries=new Set()
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry)})
  for(const g of geometries)g.addEventListener('dispose',()=>disposed.add(g))
  for(const stage of [0,1,2,3,2,1,0]){
   change.tick(2,stage,.77,.12,.17,0,1)
   root.updateMatrixWorld()
   let count=0
   root.traverseVisible(o=>{if(o.isMesh){count++;assert(o.matrixWorld.elements.every(Number.isFinite))}})
   assert.equal(count,[0,2,6,12][stage])
  }
  change.tick(5,3,0,0,0,1,-1)
  assert(!root.visible)
  change.dispose();change.dispose()
  assert.equal(chest.children.length,original)
  assert.equal(disposed.size,geometries.size)
 }
}
const shots=new Set(movies.map(i=>JSON.stringify(reversalShot(i,1,.41,false))))
assert(shots.size>=7)
console.log('PASS · '+count+' combats, phase secrecy, one Usher, saves, retries, terminal rewards, NG+7 cap, 58 articulation lifecycles')
