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
// Make a real input once per signal. On the return swing the player
// cannot change the side that was telegraphed on the first frame.
function play(id,round=0,assisted=false){
 const log=[],damage=[],saved=[]
 const tick=duel(id,round,assisted,false,(...args)=>log.push(args),n=>damage.push(n),n=>saved.push(n))
 let frame=tick(0,undefined,true)
 const until=(phase)=>{
  let count=0
  while(frame.phase!==phase&&count++<260)frame=tick(.02)
  assert.equal(frame.phase,phase)
  return frame
 }
 function defend(late=false){
  const {expected,weapon}=until('wind')
  if(late)while(frame.fraction<.7)frame=tick(.02)
  frame=tick(.02,expected)
  const hit=until('strike')
  assert(hit.success)
  assert.equal(hit.expected,expected)
  assert.equal(hit.weapon,weapon)
  return hit
 }
 return {until,defend,log,damage,saved}
}
for(const assisted of [true,false]){
 for(const [i,id] of [17,18,19,20].entries()){
  const fight=play(id,0,assisted)
  fight.until('miss')
  assert.deepEqual(fight.damage,[Math.round((112+24*i)*(assisted?.38:1))])
  const expected=[]
  for(const key of hunts[i][1][0])expected.push(fight.defend().expected)
  const choices=[...hunts[i][1][0]].map(key=>'LPR'.indexOf(key)-1)
  assert.deepEqual(expected,choices.map(x=>!assisted&&i&&x?-x:x))
  assert.deepEqual(fight.saved,[])
  fight.until('open')
  assert.equal(fight.until('wind').expected,choices[0])
 }
 for(const late of [false,true]){
  const fight=play(19,0,assisted)
  assert.equal(fight.defend(late).expected,1)
  assert.equal(fight.defend().expected,late&&!assisted?1:-1)
  assert.equal(fight.log.filter(([e,,weapon])=>e==='strike'&&weapon==='claw').length,2)
 }
}
const finale=play(20,5)
assert.deepEqual(Array.from({length:4},()=>finale.defend().weapon),['iris','claw','claw','reel'])
assert.deepEqual(finale.damage,[])
// The final reel speeds up after each lost seal. No speed penalty for assist.
function firstStrikeTime(round,assist){
 const fight=play(20,round,assist)
 fight.until('wind')
 const f=fight.until('strike')
 return f.time
}
assert(firstStrikeTime(5,false)<firstStrikeTime(1,false))
assert.equal(firstStrikeTime(5,true),firstStrikeTime(1,true))
// Progress is monotone across all four forms. Catch both accidentally
// skipped chains and a lockout after saving at the penultimate seal.
let previousStrikes=0,previousDamage=0,previousWindow=Infinity
for(const [i,[,phrases]] of hunts.entries()){
 const count=phrases.join('').length
 assert(count>previousStrikes)
 previousStrikes=count
 const fight=play(17+i)
 const warn=fight.until('wind').time
 const duration=fight.until('strike').time-warn
 fight.until('miss')
 assert(fight.damage[0]>previousDamage&&duration<previousWindow)
 previousDamage=fight.damage[0];previousWindow=duration
 for(const assisted of [false,true])for(let resume=0;resume<phrases.length;resume++){
  const seals=[],cues=[]
  const step=duel(17+i,resume,assisted,true,(e,p,w)=>{if(e==='strike')cues.push(w)},()=>assert.fail(),r=>seals.push(r))
  let f=step(0)
  for(let n=0;n<1600&&f.phase!=='won';n++){
   const move=f.phase==='wind'&&f.fraction>.68?f.expected:f.phase==='open'?0:undefined
   f=step(.06,move,true)
  }
  assert.equal(f.phase,'won')
  assert.equal(cues.length,phrases.slice(resume).join('').length)
  assert.deepEqual(seals,phrases.slice(resume+1).map((_,j)=>resume+1+j))
 }
}
console.log('PASS · Usher · 18 seal checkpoints × standard and assisted, telegraphs and escalating damage')
// Feed the last three reels at realistic latencies. A cue is a contract
// with the player, including after a long frame or a change of mind.
function returnedWolf(cycle,hz,late,assist=false,from=6){
 const route=[],saved=[],forms=[],sounds=[]
 const tick=duel(20,from,assist,false,(s,pan,w)=>sounds.push([s,pan,w]),
  ()=>assert.fail('readable signal rejected'),n=>saved.push(n),cycle)
 let f=tick(0),last,lock,first,min=Infinity
 assert.equal(f.phase,'evolve')
 while(f.phase!=='won'&&f.time<120){
  if(f.phase==='evolve'&&last!=='evolve')forms.push(f.extra)
  let answer
  if(f.phase==='wind'){
   if(last!=='wind'){
    first=f.time
    lock=[f.expected,f.weapon,f.hesitation]
    route.push(lock)
    assert.deepEqual(sounds.at(-1),['wind',-f.expected*.82,f.weapon])
   }
   assert.deepEqual([f.expected,f.weapon,f.hesitation],lock)
   if(late&&f.time-first<.70)answer=f.expected?0:1
   else answer=f.expected
  }else if(f.phase==='strike'&&last==='wind'){
   min=Math.min(min,f.time-first)
   assert(f.success)
   assert.deepEqual(sounds.at(-1),['strike',-lock[0]*.65,lock[1]])
  }else if(f.phase==='open')answer=0
  last=f.phase
  f=tick(1/hz,answer)
 }
 assert.equal(f.phase,'won')
 assert.deepEqual(forms,[1,2,3].slice(from-6))
 assert.deepEqual(saved,[7,8].slice(from-6))
 assert.equal(sounds.filter(([s])=>s==='death').length,1)
 assert(min>=(assist?1.575:.815))
 return {route,min}
}
let returns=0,shortest=Infinity
for(const hz of [18,30,60,120])for(const assist of [true,false])for(const from of [6,7,8]){
 for(const cycle of [1,2,3,4,5,6,7,8,212]){
  const a=returnedWolf(cycle,hz,false,assist,from),b=returnedWolf(cycle,hz,true,assist,from)
  returns+=2;shortest=Math.min(shortest,a.min,b.min)
  if(assist||cycle<4)assert.deepEqual(a.route,b.route)
  else assert.notDeepEqual(a.route,b.route)
 }
}
console.log('PASS · Usher returns',{returns,shortest})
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
