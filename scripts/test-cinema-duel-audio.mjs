import assert from 'node:assert/strict'
import {duelAudio} from '../src/lib/crossing/cinema-duel-audio.ts'

// Exercise the actual synthesis in Node. Only the Web Audio transport is fake.
const connected=new Set(),fx={}
let last,seed=17,count=0,peak=0
const white=Float32Array.from({length:3*44100},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1)
const node=()=>({
 connect(target){this.output=target;connected.add(this)},
 disconnect(){assert.ok(connected.delete(this))}
})
const ctx={
 state:'running',currentTime:0,sampleRate:44100,
 createBuffer(channels,n,sr){
  assert.equal(channels,1)
  const pcm=new Float32Array(n)
  return {duration:n/sr,getChannelData:()=>pcm}
 },
 createGain:()=>({...node(),gain:{}}),
 createStereoPanner:()=>({...node(),pan:{
  setValueAtTime(value){this.value=value},
  linearRampToValueAtTime(value){this.target=value}
 }}),
 createBufferSource:()=>({...node(),start(){last=this;count++},stop(){this.stopped=true}})
}
const audio=duelAudio({ctx,fx,noise:{getChannelData:()=>white}})
duelAudio(undefined).cue(0,'strike',0,false)
ctx.state='suspended'
audio.cue(1,'rise',1,false)
ctx.state='running'
for(const invalid of [-1,.5,21,NaN])audio.cue(invalid,'rise',1,false)
assert.equal(count,0)

for(const event of ['rise','wind','strike','counter','wound','death']){
 const shapes=new Set()
 for(let id=0;id<21;id++){
  audio.cue(id,event,-.8,false)
  const {buffer,output}=last
  assert.equal(output.output.output,fx)
  assert.equal(output.pan.value,-.8)
  if(event==='strike'||event==='counter')assert.ok(output.pan.target>-.8&&output.pan.target<=0)
  assert.ok(buffer.duration>0&&buffer.duration<2)
  const samples=buffer.getChannelData(0)
  assert.ok(samples[0]===0&&samples.at(-1)===0)
  let energy=0
  const windows=Array(10).fill(0)
  for(let i=0;i<samples.length;i++){
   const x=samples[i]
   peak=Math.max(peak,Math.abs(x))
   windows[Math.floor(i*10/samples.length)]+=x*x
   energy+=x*x
  }
  assert.ok(Math.sqrt(energy/samples.length)>.005)
  shapes.add(windows.map(x=>Math.round(x/energy*1000)).join(','))
  last.onended()
  assert.equal(connected.size,0)
 }
 assert.equal(shapes.size,21)
}
assert.equal(count,126)
for(const event of ['wind','strike']){
 const prints=new Set()
 for(const weapon of ['punch','iris','claw','reel']){
  audio.cue(20,event,0,false,weapon)
  const clip=last.buffer
  const samples=clip.getChannelData(0)
  assert(samples.every(s=>Number.isFinite(s)&&Math.abs(s)<=.16))
  assert(samples[0]===0&&samples.at(-1)===0)
  prints.add(samples.reduce((sum,s)=>sum+s*s,0).toFixed(4))
  last.onended()
  audio.cue(20,event,0,false,weapon)
  assert.equal(last.buffer,clip)
  last.onended()
 }
 assert.equal(prints.size,4)
}
audio.cue(20,'death',-.8,false)
last.onended()
assert.ok(peak<=.16)
const first=last
audio.cue(20,'death',2,true)
assert.equal(last.buffer,first.buffer)
assert.ok(last.output.pan.value<=1)
assert.ok(last.output.output.gain.value<first.output.output.gain.value*.5)
const oldest=last
for(const event of ['wind','strike','wound'])audio.cue(20,event,0,false)
assert.ok(oldest.stopped)
assert.equal(connected.size,9)
audio.silence()
audio.silence()
assert.equal(connected.size,0)
assert.ok(last.stopped)
assert.equal(last.onended,null)
console.log('21 battles × 6 cuts, peak',peak.toFixed(4),'· pan, mild, reuse, voice cap and cleanup OK')
