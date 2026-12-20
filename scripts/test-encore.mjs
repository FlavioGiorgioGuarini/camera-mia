import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {encore} from '../src/lib/crossing/encore.ts'

// Record actual scheduled events, without a sound card, timers, assets or
// network. Fingerprint the note intervals too, so different tempos, patches
// or transpositions alone never qualify as a new score.
const slots={theatre:8,cinema:18,rome:1,forest:1,flight:1,fishing:1}
const starts=[],live=new Set(),routes=new Set(),samples=new Set()
const digest=x=>createHash('sha256').update(x).digest('hex')
const musicBus={gain:{value:.84}}
const fx={}
const endpoint={
 connect(dest){assert.notEqual(dest,fx);routes.add(this);this.dest=dest;return dest},
 disconnect(){routes.delete(this);this.dest=undefined}
}
const param=()=>({
 points:[],setValueAtTime(v,t){
  assert(Number.isFinite(v)&&Number.isFinite(t)&&t>=ctx.currentTime)
  assert(!this.points.length||t>=this.points.at(-1)[1])
  this.points.push([v,t])
 },linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)}
})
let peakVoices=0,totalBytes=0
const ctx={
 state:'running',currentTime:0,sampleRate:48000,
 createGain(){return {...endpoint,gain:param()}},
 createStereoPanner(){return {...endpoint,pan:param()}},
 createBuffer(channels,length,rate){
  assert.equal(channels,1)
  const data=new Float32Array(length)
  totalBytes+=data.byteLength
  const buffer={duration:length/rate,data,getChannelData:()=>data}
  samples.add(buffer)
  return buffer
 },
 createBufferSource(){return {...endpoint,playbackRate:param(),
  start(at,offset){
   assert(at>=ctx.currentTime&&Number.isFinite(offset)&&offset>=0&&offset<this.buffer.duration)
   const voice=this.dest
   assert(voice.dest===musicBus||voice.dest.dest===musicBus)
   const pts=voice.gain.points
   assert.equal(pts[0][0],0);assert.equal(pts.at(-1)[0],0)
   const gain=pts[1][0],rate=this.playbackRate.points[0][0]
   assert(rate>0&&gain>0&&gain<1)
   const buf=this.buffer
   if(!buf.sha)buf.sha=digest(Buffer.from(buf.data.buffer))
   live.add(this);peakVoices=Math.max(peakVoices,live.size)
   starts.push([at,rate,gain,pts.at(-1)[1]-at,buf.sha])
  },
  stop(at){this.end=at;if(at<=ctx.currentTime)live.delete(this)}
 }}
}
function advance(t){
 ctx.currentTime=t
 for(const voice of live)if(voice.end<=t){live.delete(voice);voice.onended?.()}
}
const audio={ctx,musicBus,fx}
function exercise(family,boss,extra){
 starts.length=0
 advance(0);musicBus.gain.value=0
 const player=encore(audio,family,boss,extra)
 player.tick();assert.equal(routes.size,0)
 musicBus.gain.value=.84
 for(let frame=0;frame<48*24;frame++){
  advance(frame/24);player.tick()
  const count=starts.length
  player.tick()
  assert.equal(starts.length,count)
 }
 assert(starts.length>150)
 const fingerprint=digest(JSON.stringify(starts))
 const melody=starts.filter(([,rate,level])=>[.135,.121,.112].includes(level))
 const first=melody[0][1]
 assert(melody.length>20)
 const intervals=melody.slice(0,20).map(([,rate])=>Math.round(12*Math.log2(rate/first)))
 player.pause();player.pause()
 assert.equal(live.size,0)
 advance(90);player.tick();assert(live.size>0)
 const count=starts.length
 advance(900);player.tick()
 assert(starts.length-count<32,'late frame fired a backlog')
 ctx.state='suspended';player.tick();assert.equal(live.size,0)
 ctx.state='running';player.tick()
 const beforeTail=starts.length
 for(let i=0;i<96;i++){
  advance(900+i/24);player.tick(true,8)
  if(i===12){player.pause();player.tick(true,8)}
 }
 assert(starts.length>beforeTail,'missing resolution')
 assert.equal(live.size,0,'loop continued after resolution')
 const ended=starts.length
 advance(980);player.tick(true,8)
 assert.equal(starts.length,ended,'repeated ending')
 player.dispose();player.dispose();player.tick()
 assert.equal(routes.size,0);assert.equal(live.size,0)
 assert.equal(musicBus.gain.value,.84)
 return [fingerprint,intervals.join(',')]
}
const scores=new Set(),melodies=new Set()
for(const [family,n] of Object.entries(slots))for(let boss=0;boss<n;boss++)for(let extra=0;extra<3;extra++){
 const id=[family,boss,extra],a=exercise(...id)
 assert.deepEqual(exercise(...id),a,'non-deterministic: '+id)
 assert(!scores.has(a[0]),'same arrangement: '+id)
 assert(!melodies.has(a[1]),'transposed duplicate: '+id)
 scores.add(a[0]);melodies.add(a[1])
}
assert.equal(scores.size,90)
assert(peakVoices<=32)
assert(totalBytes<1024*1024)
for(const {data} of samples){
 assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1))
 assert(data.some(n=>Math.abs(n)>.1))
}
console.log('PASS encore',{scores:scores.size,intervals:melodies.size,peakVoices,bytes:totalBytes,instruments:samples.size})
