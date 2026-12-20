import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {duel,trials,hunts,thresholds,route} from '../src/lib/crossing/cinema-duel.ts'
const hooks=registerHooks({resolve(name,context,next){
 if(/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {negative}=await import('../src/lib/crossing/cinema-negative.ts').finally(()=>hooks.deregister())

assert.equal(trials.length,17)
assert.equal(new Set(trials.map(t=>t[1].join('-'))).size,17)
let maxDraws=0,maxFaces=0,frames=0
for(const high of [false,true]){
 const scene=new T.Scene()
 const arena=negative(scene,high)
 const root=scene.children[0]
 const pieces=root.children.length
 const camera=new T.PerspectiveCamera(64,high?16/9:390/844,.05,95)
 const poses=new Set()
 for(const [id,[name,phrases,,,,,,tint]] of trials.entries()){
  arena.enter(id)
  const actor=root.children.at(-1)
  assert.equal(root.children.length,pieces+1)
  assert.equal(root.children.find(o=>o.isPointLight).color.getHex(),tint)
  let draws=0,faces=0,disposed=0
  actor.traverse(o=>{
   if(!o.isMesh)return
   draws++
   faces+=(o.geometry.index??o.geometry.attributes.position).count/3*(o.isInstancedMesh?o.count:1)
   o.geometry.addEventListener('dispose',()=>disposed++)
  })
  assert(draws>0&&draws<=44&&faces>5000&&faces<(high?54000:27000),[name,draws,faces].join(' '))
  maxDraws=Math.max(maxDraws,draws);maxFaces=Math.max(maxFaces,faces)
  for(const reduced of [true,false]){
   const effects=[],save=[]
   const tick=duel(id,0,reduced,reduced,event=>effects.push(event),()=>assert.fail(name),r=>save.push(r))
   let f=tick(0),last=''
   for(let j=0;j<800&&f.phase!=='won';j++){
    if(f.phase!==last||j%3===0){
     arena.frame(f,camera,reduced,reduced)
     scene.updateMatrixWorld();camera.updateMatrixWorld()
     if(!j&&!reduced)poses.add(camera.position.toArray().join(','))
     assert(camera.matrixWorld.elements.every(Number.isFinite),name)
     actor.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),name))
     frames++
    }
    last=f.phase
    f=tick(.095,f.phase==='wind'?f.expected:f.phase==='open'?0:undefined)
   }
   assert.equal(f.phase,'won',name)
   assert.equal(effects.at(0),'rise')
   assert.equal(effects.at(-1),'death')
   assert.equal(effects.filter(e=>e==='strike').length,phrases.join('').length)
   assert.deepEqual(save,phrases.slice(1).map((_,i)=>i+1))
  }
  arena.leave()
  assert(!root.visible&&disposed>0&&root.children.length===pieces)
 }
 assert.equal(poses.size,17)
}
const all=trials.map((_,i)=>i)
assert.deepEqual(route({seen:all}),{cleared:0,defeated:0,due:false})
assert.equal(route({seen:[0,1,3],cleared:4,defeated:4}).cleared,2)
assert.deepEqual(route({seen:all,cleared:17,defeated:0}),{cleared:6,defeated:0,due:true})
for(const [i,n] of thresholds.entries()){
 const seen=all.slice(0,n)
 assert.deepEqual(route({seen,cleared:n,defeated:i}),{cleared:n,defeated:i,due:true})
 assert.deepEqual(route({seen,cleared:n,defeated:i+1}),{cleared:n,defeated:i+1,due:false})
 const phrases=hunts[i][1]
 const saved=[]
 const step=duel(17+i,0,false,false,()=>{},()=>assert.fail(),r=>saved.push(r))
 let f=step(0)
 for(let j=0;j<800&&f.phase!=='won';j++)f=step(.09,f.phase==='wind'?f.expected:f.phase==='open'?0:undefined)
 assert.equal(f.phase,'won')
 assert.equal(saved.length,2+i)
 assert.equal(f.total,phrases.length)
}
const hits=[]
const test=from=>duel(16,from,false,false,()=>{},hp=>hits.push(hp),()=>assert.fail())
for(const bad of [-1,1.2,5,Infinity])assert.equal(test(bad)(0).round,0)
const tick=test(4)
let state=tick(0,undefined,true)
assert.equal(state.phase,'ready')
for(let i=0;i<30&&state.phase!=='wind';i++)state=tick(.05)
assert.equal(state.expected,0)
assert.equal(tick(1000,-1).phase,'wind')
for(let i=0;i<60&&state.phase!=='miss';i++)state=tick(.06)
assert.equal(state.phase,'miss')
assert.equal(state.round,4)
assert.deepEqual(hits,[116])
console.log('PASS · 17 CINE bosses × two presets × two motion modes', {frames,maxDraws,maxFaces})
