import assert from 'node:assert/strict'
import './theatre-speakers.mjs'
import {performanceState,budgetMs,frieze,displayTime,searchAid,quickMs} from '../src/lib/crossing/theatre-state.ts'
import {theatreMenu} from '../src/lib/crossing/theatre-menu.ts'
import {floor,fragments,reach} from '../src/lib/crossing/theatre-map.ts'
import {labels} from '../src/lib/crossing/messages.ts'
import {chapters,chapterLinks,entryLinks,chapterNumber,readVisit,checkpointSlot,slot,theatreSlot,sideVisit} from '../src/lib/crossing/chapters.ts'

assert.equal(chapterNumber(9),'09')
assert.equal(new Set(chapters.map(c=>c.key)).size,chapters.length)
assert.equal(chapterLinks[0],'#domain')
assert.equal(chapters[8].key,'bari')
assert.equal(chapters[9].key,'theatre')
assert.equal(chapterLinks[9],'#domain-9')
chapters.forEach((_,i)=>assert.equal(chapterLinks[i],i?'#domain-'+i:'#domain'))
for(const bad of ['#domain-0','#domain-09','#domain--9','#domain-18','#domain-1x'])assert(!chapterLinks.includes(bad))
for(const bad of [null,'{','{"chapter":-1}','{"chapter":18}','{"chapter":"9"}'])assert.equal(readVisit(bad),undefined)
assert.deepEqual(readVisit('{"chapter":8,"data":{"at":267}}'),{chapter:8,data:{at:267}})
assert(entryLinks.includes('#domain-0'))
assert.equal(chapters.length,10)
assert.equal(chapters.at(-1).key,'theatre')
for(let chapter=10;chapter<=18;chapter++){
 assert(!entryLinks.includes('#domain-'+chapter))
 const raw=JSON.stringify({chapter,data:{v:1}})
 assert.equal(readVisit(raw),undefined)
 assert.equal(sideVisit(raw),undefined)
 assert.equal(checkpointSlot({chapter}),undefined)
 assert.equal(checkpointSlot({chapter,preview:true}),undefined)
}
assert.equal(checkpointSlot({chapter:9}),slot)
assert.equal(checkpointSlot({chapter:9,preview:true,data:{tour:true}}),undefined)
assert.equal(checkpointSlot({chapter:5,preview:true}),undefined)
const side={chapter:9,data:{v:1,phase:'search',found:[1,5,7]}}
const read=sideVisit(JSON.stringify(side))
assert.deepEqual(read,{...side,preview:true})
assert.equal(checkpointSlot(read),theatreSlot)
assert.notEqual(slot,theatreSlot)
assert.equal(sideVisit(JSON.stringify({chapter:9,data:{v:1,tour:true}})),undefined)
assert.equal(sideVisit('{"chapter":8}'),undefined)
const run=()=>performanceState({v:1,phase:'search'})
const sequence=performanceState(null)
sequence.resume(0)
let now=0
for(const expected of ['prologue','ticket']){
 sequence.advance(now+=100,true)
 assert.equal(sequence.state.phase,expected)
}
sequence.action();sequence.action();sequence.advance(now+=100,true)
assert.equal(sequence.state.phase,'concert')
sequence.advance(now+=14999)
assert.equal(sequence.state.phase,'concert')
const skipped=performanceState(sequence.snapshot({x:0,y:0,z:1,yaw:0,pitch:0}))
skipped.resume(0);skipped.advance(0,true)
assert.equal(skipped.state.phase,'stand')
assert.equal(skipped.state.concertComplete,false)
sequence.advance(++now)
assert.equal(sequence.state.phase,'stand')
assert.equal(sequence.state.concertComplete,true)
sequence.advance(now+=3000,true)
assert.equal(sequence.state.phase,'stand')
sequence.action();sequence.action()
for(const phase of ['incident','montage','search']){
 sequence.advance(++now,true)
 assert.equal(sequence.state.phase,phase)
}
assert.equal(sequence.state.remaining,budgetMs)
assert.equal(displayTime(budgetMs),'30:00')
assert.equal(displayTime(1),'00:01')
for(const rate of [15,30,60,120]){
 const r=run();r.resume(0)
 for(let i=1;i<=rate*4;i++)r.advance(1000*i/rate)
 assert(Math.abs(r.state.remaining-budgetMs+4000)<1e-5)
 r.pause();r.resume(100000);r.advance(130000)
 assert(Math.abs(r.state.remaining-budgetMs+34000)<1e-5)
}
const shuffled=[23,5,20,13,14,9,10,1,6,7,2,11,8,18,21,19,3,4,22,17,15,12,16]
const pos={x:0,y:0,z:1,yaw:0,pitch:0}
// The active inscription uses playing time, including on slow frames,
// after backgrounding, and when the last number isn't 23.
{
 const legacy=performanceState({v:1,phase:'search',found:[3,17]})
 assert.equal(performanceState(legacy.snapshot(pos)).state.inscription,0)
 const first=run();first.resume(0)
 first.advance(301000,false,23,300900)
 first.advance(302000,false,9,301500)
 first.pause()
 const resumed=performanceState(JSON.parse(JSON.stringify(first.snapshot(pos))))
 resumed.resume(500000);resumed.advance(503499)
 assert.equal(resumed.state.inscription,9)
 resumed.advance(503500)
 assert.equal(resumed.state.inscription,0)
 first.action();first.action();first.retry()
 assert.equal(first.state.inscription,0)
 first.resume(502000);first.advance(502050,false,9)
 assert.equal(first.state.inscription,9)
}
assert.equal(performanceState(sequence.snapshot(pos)).state.concertComplete,true)
assert.equal(performanceState({v:1,phase:'stand',films:[6]}).state.concertComplete,false)
assert.equal(quickMs,300_000)
for(const ms of [quickMs,quickMs+1]){
 const r=run();r.resume(0)
 assert.equal(searchAid(budgetMs,budgetMs,23),0)
 r.advance(91_000)
 assert.equal(searchAid(r.state.remaining,r.state.lastFind,23),1)
 for(let i=1;i<=23;i++)r.advance(ms,false,i)
 assert.equal(r.state.phase,'resolve')
 assert.equal(r.snapshot(pos).fast,false)
 r.advance(ms+12400)
 assert.equal(r.state.phase,'won')
 assert.equal(r.snapshot(pos).elapsedMs,ms)
 assert.equal(r.snapshot(pos).fast,ms===quickMs)
 assert.equal(performanceState(r.snapshot(pos)).snapshot(pos).fast,ms===quickMs)
}
for(const deadline of [-1,0,1]){
 let g=run();g.resume(0)
 for(let i=0;i<22;i++){
  if([0,1,12].includes(i)){
   g=performanceState(JSON.parse(JSON.stringify(g.snapshot(pos))))
   g.resume(0);assert.equal(g.state.found.size,i)
  }
  assert(!g.advance(0,true,shuffled[i]))
  assert.equal(g.advance(0,false,shuffled[i]),shuffled[i])
  assert(!g.advance(0,false,shuffled[i]))
 }
 g=performanceState(g.snapshot(pos));g.resume(0)
 assert.equal(g.state.found.size,22)
 g.advance(budgetMs+40,false,16,budgetMs+deadline)
 if(deadline<0){
  assert.equal(g.state.phase,'resolve');assert.equal(g.state.remaining,1)
  assert.equal(g.state.inscription,16)
  g.advance(budgetMs+3040)
  g=performanceState(g.snapshot(pos));g.resume(0)
  assert.equal(g.state.found.size,23)
  g.advance(999);assert.equal(g.state.inscription,16)
  g.advance(1000);assert.equal(g.state.inscription,0)
  g.advance(1001,true);assert.equal(g.state.phase,'won')
 }else{
  assert.equal(g.state.phase,'lost');g.retry()
  assert.equal(g.state.remaining,budgetMs);assert.equal(g.state.found.size,0)
 }
}
for(const phase of ['foyer','centre','search']){
 const stalled=performanceState({v:1,phase,pose:{x:0,y:0,z:34,yaw:0,pitch:0}})
 assert(stalled.state.pose.z<31)
}
const broken=performanceState({v:1,phase:'search',pose:{x:4,y:3,z:-1},found:[-1,111,3,3,'5']})
assert.deepEqual([...broken.state.found],[3]);assert.equal(broken.state.pose.x,0)
broken.action();assert.equal(broken.state.phase,'search');broken.action();assert.equal(broken.state.phase,'lost')
broken.tour();broken.resume(0);broken.advance(budgetMs+1,false,10)
assert.equal(broken.state.phase,'tour');assert.equal(broken.state.found.size,1)
assert.equal(fragments.length,23)
assert.equal(new Set(fragments.map(p=>JSON.stringify(p))).size,23)
for(const p of fragments)assert.equal(floor(p.x,p.z,p.y),p.y)
assert(!reach({x:-11.9,y:3,z:-3.5},{x:-11.9,y:3,z:-2.5}))
assert(!reach({x:0,y:3,z:11.9},{x:0,y:6,z:11.9}))
assert(!reach({x:0,y:0,z:0},{x:3,y:0,z:0}))
// The ninth fragment and the threshold overlap. Walk round either edge
// without leaving the warning zone, then collect instead of crossing.
for(const side of [-1,1]){
 const threshold={x:0,y:0,z:9},p={x:0,y:0,z:9.85}
 const g=performanceState({v:1,phase:'search'})
 g.resume(0)
 assert(reach(p,threshold,1.55)&&!reach(p,fragments[8]))
 g.action();assert(g.state.warned)
 for(let i=1;i<=45;i++){
  p.x=side*Math.min(i,20)*.05
  p.z=9.85-Math.max(0,i-20)*.05
  assert.equal(floor(p.x,p.z,p.y),0)
  assert(Math.hypot(p.x,p.z-9)>.58&&reach(p,threshold,1.55))
 }
 assert(reach(p,fragments[8]))
 assert.equal(g.advance(700,false,9),9)
 assert.equal(g.state.warned,false,'Taking fragment 09 must cancel the pending crossing')
 g.action();assert.equal(g.state.phase,'search');assert(g.state.warned)
 g.action();assert.equal(g.state.phase,'lost')
}
console.log('PASS · theatre routes, concert, skip, active time, deadline, saves, outcome, tour and collision boundaries')

import script from '../src/lib/crossing/theatre-text.json' with {type:'json'}
for(const [lang,t] of Object.entries(script)){
 const copy=labels(lang)
 assert.equal(copy.names.length,chapters.length,lang)
 assert.equal(copy.names[9],theatreMenu(lang).title,lang)
 assert.equal(copy.end,theatreMenu(lang).title,lang)
 assert.equal(copy.final,theatreMenu(lang).won,lang)
 assert(copy.startSea&&copy.restartSea&&copy.prologue)
 assert(t.lines.every(line=>line.split(' · ')[1]?.trim()),lang)
 assert.match(theatreMenu(lang).warning,/2026/,lang)
 assert.match(t.lines[0],/23/,lang)
 assert.match(t.lines[4],/23|الثلاث والعشرين/,lang)
 assert.equal(t.lines.length,10,lang)
 assert.equal(t.areas.length,23,lang)
 assert.equal(new Set(t.graffiti).size,23,lang)
}
assert.equal(script.it.graffiti.map(s=>s[0]).join(''),'ORAFLAVIOHAVENTITREANNI')
assert.equal(frieze(script.it.graffiti,new Set(shuffled)),'ORA FLAVIO HA VENTITRÉ ANNI')
assert.equal(Object.keys(script).length,14)

// Trace continuous walks including the two stair wells and the stage ramps.
let p={x:0,y:0,z:34}
const reached=new Set()
function walk(x,z){
 const {x:x0,z:z0}=p
 const n=Math.ceil(Math.hypot(x-x0,z-z0)/.074)
 for(let i=1;i<=n;i++){
  const a=x0+(x-x0)*i/n,b=z0+(z-z0)*i/n,h=floor(a,b,p.y)
  assert.notEqual(h,undefined,JSON.stringify({p,x,z,a,b}))
  p={x:a,y:h,z:b}
 }
 fragments.forEach((f,i)=>{if(reach(p,f))reached.add(i+1)})
}
walk(0,29);walk(-2.4,29);walk(3,26);walk(0,24);walk(-2,21)
walk(0,24);walk(8,24);walk(8,19);walk(8,24);walk(-6,24)
for(let storey=1;storey<=7;storey++){
 walk(-6,19.5);walk(-6,15);walk(0,15)
 assert.equal(p.y,storey*3)
 if(storey===1){
  walk(0,24)
  for(const side of [-1,1]){walk(side*8,24);walk(side*8,20);walk(side*8,24)}
  walk(0,24);walk(0,15)
 }
 walk(0,11.9);walk(0,13)
 if(storey<7){
  const side=storey%2?-1:1,z=[0,-7.5,-10.5,-4.5,-7.5,-10.5,-4.5][storey]
  const edge=i=>walk(side*13*Math.sin(Math.PI*i/64),13*Math.cos(Math.PI*i/64))
  for(let i=1;i<=32;i++)edge(i)
  walk(side*13,z);walk(side*11.9,z);walk(side*13,z)
  for(let i=32;i>=0;i--)edge(i)
 }
 walk(0,24);walk(-6,24)
}
for(let storey=7;storey>=1;storey--){
 walk(6,24);walk(6,15);assert.equal(p.y,(storey-1)*3);walk(0,15);walk(0,24)
}
walk(0,7.6);walk(0,0);walk(0,-6.8);walk(-4,-10.3)
walk(-6,-6.9);walk(-9,-6.9);walk(-9,-22.3);walk(0,-22);walk(9,-22.3)
walk(9,-12.7);walk(0,-12.7);walk(9,-12.7);walk(9,-6.9)
assert.equal(p.y,0)
assert.deepEqual(fragments.map((_,i)=>i+1).filter(id=>!reached.has(id)),[])
console.log('PASS · continuous route to every fragment, seven storeys, two stair wells and both ramps')

// The rear wing of the fly tower extends past the main wall.
assert.equal(floor(0,-40,0),undefined)
assert.equal(floor(0,-43,0),0)
assert.equal(floor(19,-40,0),0)

// Exercise the live scheduler against a small recording graph. No browser,
// AudioContext or generated buffers on disk are required.
import {theatreScore,quarter} from '../src/lib/crossing/theatre-score.ts'
assert.equal(20*quarter,15)
const bus={},effects={},edges=[],sources=[]
const finite=(...args)=>args.forEach(value=>assert(Number.isFinite(value)))
const param={setValueAtTime:finite,exponentialRampToValueAtTime:finite,linearRampToValueAtTime:finite,
 setValueCurveAtTime(curve,start,length){finite(start,length);assert(length>0&&curve.every(Number.isFinite))}}
function node(){
 return {gain:{...param},frequency:{...param},pan:{},detune:{...param},
  connect(to){edges.push(to);return to},disconnect(){this.closed=true},
  setPeriodicWave(){},start(at){finite(at);assert(at>=ctx.currentTime);sources.push(this)},
  stop(at){if(at!==undefined)finite(at)}}
}
const ctx={sampleRate:24000,currentTime:0,createGain:node,createOscillator:node,createConvolver:node,
 createStereoPanner:node,createBufferSource:node,createBiquadFilter:node,
 createPeriodicWave(){return {}},createBuffer:(channels,n)=>({getChannelData:()=>new Float32Array(n)})}
const score=theatreScore({ctx,musicBus:bus,fx:effects})
assert(edges.includes(bus)&&!edges.includes(effects))
score.tick('concert',0,budgetMs,0,0)
assert(sources.length>0)
const initial=sources.length
score.tick('concert',0,budgetMs,0,0)
assert.equal(sources.length,initial)
score.pause()
assert(sources.every(node=>node.closed))
ctx.currentTime=63
score.tick('concert',8.4,budgetMs,0,0)
assert(sources.length>initial)
for(const phase of ['stand','centre','alarm','incident','search','resolve','won']){
 ctx.currentTime+=2
 score.tick(phase,0,budgetMs-3_000,1,phase==='search'?1:0)
}
score.dispose()
assert(sources.every(node=>node.closed))
console.log('PASS · theatre score routing, scheduling, pause, seek and disposal')
