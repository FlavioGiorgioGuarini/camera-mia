import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {clubSound} from '../src/lib/crossing/club-sound.ts'

// Drive the actual Web Audio score without a browser audio device. Record the
// signals upstream of the panner so this also catches clipped/empty buffers.
function session(high=true,reduced=false){
 const starts=[],nodes=[]
 const data=Float32Array.from({length:4013},(_,i)=>Math.sin(i*i*.71))
 const param={setTargetAtTime(v){assert(Number.isFinite(v))}}
 function node(){
  const n={connect(to){return to},disconnect(){n.closed=true}}
  nodes.push(n)
  return n
 }
 const ctx={
  state:'running',currentTime:0,sampleRate:48000,
  createBuffer(channels,n,rate){
   assert.equal(channels,1)
   const samples=new Float32Array(n)
   return {getChannelData:()=>samples,duration:n/rate}
  },
  createBufferSource(){return Object.assign(node(),{stop(){},start(t,offset){
   const buffer=this.buffer
   assert(offset>=0&&offset<buffer.duration)
   const samples=buffer.getChannelData(0)
   const peak=samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
   assert(peak>0.001&&peak<=.118)
   assert(Math.abs(samples[0])+Math.abs(samples.at(-1))===0)
   starts.push({t,offset,duration:buffer.duration})
  }})},
  createGain:()=>Object.assign(node(),{gain:{...param}}),
  createPanner:()=>Object.assign(node(),{positionX:param,positionY:param,positionZ:param})
 }
 const score=clubSound({audio:{ctx,fx:{},noise:{getChannelData:()=>data}},camera:new PerspectiveCamera(),high,reduced})
 return {starts,nodes,play(time,clock=time){ctx.currentTime=clock;score.tick(time,Math.min(time/2,1))},
  close(){score.dispose();assert(nodes.every(n=>n.closed))}}
}
for(const hz of [23,60,120]){
 const run=session(hz>30)
 for(let i=0;i<5*hz;i++)run.play(i/hz)
 assert.deepEqual(run.starts.map(s=>s.duration),[1.02,.72,.78,.83,1.08,.97,.94])
 assert.equal(run.nodes.filter(n=>n.panningModel==='HRTF').length,hz>30?3:0)
 run.close()
}
const pause=session()
pause.play(.17);pause.play(.2,7)
assert.equal(pause.starts.length,2)
assert(Math.abs(pause.starts[1].offset-.16)<.00001)
pause.play(4.55,9);pause.close()
for(const reduced of [true,false]){
 const run=session(false,reduced)
 if(reduced)run.play(.1)
 run.play(4.55)
 assert.equal(run.nodes.length,0)
 run.close()
}
console.log('Club · 7 signals, 23/60/120 Hz, reduced motion, skip, resume and disposal')

import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import grid from '../src/lib/crossing/club-grid.json' with {type:'json'}
import {clubFrame,danceCell} from '../src/lib/crossing/club-track.ts'
const song=readFileSync('public/crossing/hard-core-techno-380591.mp3')
assert.equal(createHash('sha256').update(song).digest('hex'),grid.sha256)
assert.equal(grid.loop,8006103/44100)
assert.equal(grid.beats.length,488)
for(const [i,t] of grid.beats.entries()){
 assert(t<(grid.beats[i+1]??grid.loop))
 const frame=clubFrame(t)
 assert.equal(frame.beat,i)
 assert.equal(frame.hit,grid.kick[i])
 assert(Math.abs(clubFrame(t+grid.loop*20).beat-i)<1e-8)
}
for(const t of [5.929,77.491,136.929071]){
 assert(clubFrame(t).hit>.86)
 assert(clubFrame(t+.04).low>.62)
}
assert(clubFrame(71).drive<clubFrame(78).drive)
assert.equal(clubFrame(177).hit,0)
assert.deepEqual(new Set([16,16.5,17,17.5].map(danceCell)),new Set([0,1,2,3]))
console.log('PASS club music · 488 beats, breaks, 4 cells, 20 loops')
