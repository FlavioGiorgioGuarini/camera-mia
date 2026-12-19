import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
const mocks={
 './audio':'export const switchBus=()=>globalThis.fx,scoreBus=()=>globalThis.music,playing=()=>false,toggle=()=>{}',
 './crossing/scene-fetch':'export const sceneFetch=async ()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})',
 './base':'export const base="test://"'
}
const hooks=registerHooks({resolve(id,c,next){
 if(id in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[id]),shortCircuit:true}
 return next(id,c)
}})
const {abyssAudio}=await import('../src/lib/abyss-audio.ts').finally(()=>hooks.deregister())
globalThis.requestIdleCallback=()=>{}
function simulation(sampleRate=48000){
 const sources=[],pans=[]
 const param=()=>({value:0,events:[],
  setValueAtTime(v,t){this.events.push([v,t,0]);this.value=v},
  setTargetAtTime(v,t,d){this.events.push([v,t,d]);this.value=v},
  cancelScheduledValues(t){this.events=this.events.filter(e=>e[1]<t)},
  linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)},
  exponentialRampToValueAtTime(v,t){this.setValueAtTime(v,t)}
 })
 function node(extra={}){return {...extra,connect(n){this.out=n;return n},disconnect(){this.out=null}}}
 function create(){
  const n=node({frequency:param(),start(at=ctx.currentTime,offset=0){this.at=at;this.offset=offset},
   stop(t=ctx.currentTime){this.stopAt=t;if(t<=ctx.currentTime)this.onended?.()}})
  sources.push(n);return n
 }
 const ctx={sampleRate,currentTime:0,createGain:()=>node({gain:param()}),
  createBiquadFilter:()=>node({frequency:param()}),createStereoPanner(){const n=node({pan:param()});pans.push(n);return n},
  createBufferSource:create,createOscillator:create,
  createBuffer(ch,n,r){const wave=new Float32Array(n);return {numberOfChannels:ch,duration:n/r,sampleRate:r,getChannelData:()=>wave}},
  decodeAudioData:async()=>({duration:5})
 }
 globalThis.fx={ctx,bus:node()};globalThis.music={ctx,bus:node()}
 const ac=new AbortController(),a=abyssAudio(ac.signal)
 a.start()
 return {ctx,ac,a,sources,pans}
}
// Integrate setTargetAtTime analytically, sampling the envelope at 1 ms.
function peaks(steps){
 const result=[]
 let now=0,tau=1,value=0,goal=0,k=0
 function advance(t){value=goal+(value-goal)*Math.exp((now-t)/tau);now=t}
 for(let i=0;i<8400;i++){
  const t=i*.001
  while(k<steps.length&&steps[k][1]<=t){
   const [target,at,d]=steps[k++]
   advance(at);goal=target;tau=d||1;if(!d)value=goal
  }
  advance(t)
  const slot=Math.floor(i/840)*2+Number(i%840>=205)
  result[slot]=Math.max(result[slot]??0,value)
 }
 return result
}

let reference
for(const rate of [22050,44100,48000,96000])for(const fps of [18,30,60,120]){
 const {ctx,ac,a,sources,pans}=simulation(rate)
 a.follow(-5,-16,1,0)
 const pulse=sources.at(-1),level=pulse.out.gain
 assert(pulse.frequency.events[0][0]>=63&&pulse.frequency.events[0][0]<=75)
 for(let i=1;i<=8.4*fps;i++){
  const t=i/fps
  ctx.currentTime=Math.floor(t*rate/128)*128/rate
  a.follow(-5,-16,1,t)
 }
 const p=peaks(level.events)
 assert(p.every((v,i)=>i%2?v>.25&&v<.26:v>.34&&v<.35))
 reference??=p
 assert.deepEqual(p,reference)
 assert(level.events.length<=135)
 assert(pans[0].pan.events.length===Math.floor(8.4*Math.min(30,fps))+1)
 ctx.currentTime+=.01
 a.follow(5,-16,0,9)
 assert(level.events.every(e=>e[1]<=ctx.currentTime))
 assert.equal(level.events.at(-1)[0],0)
 // A skipped intro resets the game clock. Never play a backlog of beats.
 const n=level.events.length
 ctx.currentTime+=18
 a.follow(0,-8,1,19.1)
 assert(level.events.length-n<=4)
 assert(level.events.slice(n).every(e=>e[1]>=ctx.currentTime&&e[1]<=ctx.currentTime+.075))
 ac.abort()
}
console.log('PASS · 16 clock combinations, 10 double pulses each, first pair',reference.slice(0,2))

const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b)
for(const rate of [44100,48000,96000]){
 const {ctx,ac,a,sources,pans}=simulation(rate)
 await new Promise(resolve=>setImmediate(resolve))
 const score=sources.find(n=>n.buffer?.duration===5)
 assert(score.loop&&score.out===globalThis.music.bus)
 ctx.currentTime=4.8
 a.follow(-6,-19,.8,.1)
 a.sound('roar')
 const roar=sources.at(-1),side=pans[0].pan.value
 assert(side<0&&roar.buffer.numberOfChannels===1)
 ctx.currentTime=5.1
 a.sound('sink')
 const sink=sources.at(-1)
 a.sound('fire')
 const transient=sources.at(-1)
 ctx.currentTime=5.2
 a.pause(true);a.pause(true)
 assert(!score.out&&!roar.out&&!sink.out&&!transient.out)
 const n=sources.length
 ctx.currentTime+=20
 a.sound('roar');a.follow(6,-19,1,2)
 assert.equal(sources.length,n)
 a.pause(false)
 const m=sources.length
 a.pause(false)
 assert.equal(sources.length,m)
 const resumed=node=>sources.findLast(s=>s.buffer===node.buffer)
 close(resumed(score).offset,.2)
 close(resumed(roar).offset,.4)
 close(resumed(sink).offset,.1)
 const pan=pans.at(-1)
 close(pan.pan.value,side)
 assert.equal(pan.pan.events[0][2],0)
 for(const node of [resumed(roar),resumed(sink)]){
  assert.equal(node.out.out.out,pan)
  assert.deepEqual(node.out.gain.events.map(e=>e[0]),[0,1])
  close(node.out.gain.events[1][1]-node.at,.006)
 }
 ctx.currentTime+=.7
 a.follow(6,-19,.6,1.2)
 close(pan.pan.value,-side)
 a.pause(true)
 ctx.currentTime+=8
 a.pause(false)
 close(resumed(roar).offset,1.1)
 close(resumed(sink).offset,.8)
 close(resumed(score).offset,.9)
 // Simulate delayed onended delivery after the end of the short call.
 ctx.currentTime+=.8
 a.pause(true);a.pause(false)
 assert.equal(sources.filter(s=>s.buffer===roar.buffer).length,3)
 close(resumed(sink).offset,1.6)
 a.pause(true);ac.abort();a.pause(false)
 assert(sources.every(s=>!s.out)&&pans.every(p=>!p.out))
}
console.log('PASS · overlapping calls, music loop, stereo bearing, repeated pauses and abort')
