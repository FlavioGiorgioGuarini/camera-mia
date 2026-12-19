import assert from 'node:assert/strict'
import {contacts,fallTimes,releases,reverseShot} from '../src/lib/crossing/theatre-portal.ts'
import {theatreFoley,foldBuffer} from '../src/lib/crossing/theatre-foley.ts'
const fx={},voices=[]
const ctx={currentTime:0,
 createBuffer(n,size,sampleRate){
  const data=Array.from({length:n},()=>new Float32Array(size))
  return {sampleRate,getChannelData:i=>data[i]}
 },
 createBufferSource(){return {
  connect(node){assert.equal(node,fx)},
  start(at,offset){assert(at>=ctx.currentTime&&offset>=0);this.at=at;this.offset=offset;voices.push(this)},
  stop(){this.stopped=true},disconnect(){this.closed=true}
 }}
}
const buffer=foldBuffer(ctx)
const [L,R]=[0,1].map(i=>buffer.getChannelData(i))
assert.deepEqual(L,foldBuffer(ctx).getChannelData(0))
let peak=0
for(const a of [L,R])for(const x of a)peak=Math.max(peak,Math.abs(x))
assert(peak<.59&&peak>.15)
const start=contacts[1]-.65
function energy(a,t){
 const at=Math.round((t-start)*buffer.sampleRate)
 return a.subarray(at,at+2400).reduce((sum,x)=>sum+x*x,0)
}
assert(energy(L,contacts[1])>2*energy(R,contacts[1]))
assert(energy(R,contacts[0])>2*energy(L,contacts[0]))
for(const lane of [0,1]){
 const t=releases[lane]+fallTimes[lane]
 const [near,far]=(t<reverseShot)===Boolean(lane)?[L,R]:[R,L]
 assert(energy(near,t)>1.5*energy(far,t),'listener orientation at paper landing')
 assert(energy(near,t)>.025&&energy(near,t)<energy(near,contacts[1])*.08)
 assert(energy(near,t)>energy(near,t-.11)*4,'paper failed to settle on cue')
}
const world={audio:{ctx,fx},mild:true,reduced:false}
const f=theatreFoley(world)
f.tick('incident',6)
world.mild=false;world.reduced=true
f.tick('incident',6)
world.reduced=false
assert.equal(voices.length,0)
f.tick('incident',start-.07)
assert(Math.abs(voices[0].at-.07)<1e-6)
for(let i=1;i<=60;i++){
 ctx.currentTime=i/60
 f.tick('incident',start-.07+i/60)
}
assert.equal(voices.length,1)
f.pause()
assert(voices[0].stopped&&voices[0].closed)
ctx.currentTime+=30
f.tick('incident',start+.93)
assert(Math.abs(voices[1].offset-.93)<1e-6)
f.tick('search',0)
assert(voices[1].closed)
f.tick('incident',9)
assert.equal(voices.length,2)
f.tick('incident',6)
f.dispose()
f.tick('incident',6)
assert.equal(voices.length,3)
assert(voices.every(v=>v.closed&&v.stopped))
console.log('PASS · theatre stereo, timing, seek, comfort, end and disposal · peak',peak.toFixed(3))
