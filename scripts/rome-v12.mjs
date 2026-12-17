import assert from 'node:assert/strict'
import {v12} from '../src/lib/crossing/rome-v12.ts'

// Small deterministic graph double. It checks lifecycle, scheduling and
// tuning math; actual Web Audio output still needs audition in a browser.
const live=new Set(),sources=new Set(),banks=[]
let now=0,made=0,peak=0,peakSources=0,limit=0
function check(n){assert(Number.isFinite(n))}
function param(){
 return {
  set value(n){check(n);this.last=n},
  setValueAtTime(n,t){check(n);check(t);this.last=n},
  setTargetAtTime(n,t,k){assert(k>0);this.setValueAtTime(n,t)},
  linearRampToValueAtTime(n,t){this.setValueAtTime(n,t)},
  exponentialRampToValueAtTime(n,t){assert(n>0);this.setValueAtTime(n,t)}
 }
}
function node(){
 const obj={
  gain:param(),pan:param(),frequency:param(),Q:param(),playbackRate:param(),
  connect(n){return n},
  disconnect(){live.delete(this);sources.delete(this)},
  set curve(v){limit=Math.max(...v.map(Math.abs))},
  setPeriodicWave(w){this.wave=w;banks.push(this)},
  start(t=now){assert(!this.started);check(t);this.started=true;sources.add(this);peakSources=Math.max(peakSources,sources.size)},
  stop(t=now){assert(this.started);check(t);this.end=t}
 }
 live.add(obj);made++
 peak=Math.max(peak,live.size)
 return obj
}
const ctx={
 state:'running',get currentTime(){return now},
 createGain:node,createOscillator:node,createBiquadFilter:node,createWaveShaper:node,
 createStereoPanner:node,createBufferSource:node,
 createPeriodicWave(real,imag){return {real,imag}}
}
function advance(dt){
 now+=dt
 for(const n of sources)if(n.end<=now)n.onended?.()
}
function exercise(mild){
 now=0
 const fx={},noise={duration:3}
 const car=v12({ctx,fx,noise,vocalPower:()=>Math.abs(Math.sin(now))})
 function drive(gear=2,rpm=4000,blade=.3,gas=.64,brake=.13){
  car.tick(.02,126,gas,brake,gear,rpm,blade,mild)
  advance(.02)
 }
 drive()
 assert.equal(live.size,0)
 ctx.state='suspended'
 car.hit('doorOpen',mild)
 assert.equal(live.size,0)
 ctx.state='running'
 for(const cue of ['popUp','doorOpen','doorClose','dashboard','ignition','acceleration']){
  const old=made
  car.hit(cue,mild)
  assert(made>old)
  const count=made
  car.hit(cue,mild)
  assert.equal(made,count)
  advance(.54)
 }
 drive()
 assert.equal(banks.at(-1).frequency.last,200)
 assert.equal(banks.at(-2).frequency.last,200)
 const l=banks.at(-2).wave.imag,r=banks.at(-1).wave.imag
 assert(l[1]*r[1]<0&&l[2]*r[2]>0)
 for(let i=0;i<800;i++){
  const t=i*.02
  drive(1+Math.floor(i/160),Math.min(9000,900+80*(i%160)),.5+.5*Math.cos(t*6),i%200<160?.93:0,i%200>180?1:0)
 }
 advance(1)
 assert.equal(sources.size,7)
 drive(0,0,0)
 for(let i=0;i<40;i++)drive(0,0,0)
 assert.equal(sources.size,0)
 drive(1,820,0);assert.equal(sources.size,6)
 car.hit('ignition',mild);car.pause();car.pause()
 assert.equal(live.size,0)
 drive(5,9000,.1);assert.equal(sources.size,6)
 car.tick(.01,NaN,NaN,NaN,NaN,NaN,NaN,mild)
 car.dispose();car.dispose();drive();car.hit('popUp',mild)
 assert.equal(live.size,0)
 assert.equal(sources.size,0)
 assert(limit>0&&limit<.291)
}
exercise(false);exercise(true)
const none=v12(undefined)
none.hit('acceleration',false);none.tick(.05,170,1,0,4,7532,.7,false)
none.pause();none.dispose()
console.log({made,peak,peakSources,limit,remaining:live.size})
