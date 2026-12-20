import assert from 'node:assert/strict'
import {Group,Matrix4,PerspectiveCamera,Vector3} from 'three'
import {clubRig} from '../src/lib/crossing/club-rig.ts'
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
const song=readFileSync('public/crossing/ferro-nero.mp3')
assert.equal(createHash('sha256').update(song).digest('hex'),grid.sha256)
assert.equal(grid.loop,1992282/44100)
assert.equal(grid.beats.length,128)
for(const [i,t] of grid.beats.entries()){
 assert(t<(grid.beats[i+1]??grid.loop))
 const frame=clubFrame(t)
 assert.equal(frame.beat,i)
 assert.equal(frame.hit,grid.kick[i])
 assert(Math.abs(clubFrame(t+grid.loop*20).beat-i)<1e-8)
}
for(const t of [grid.beats[16],grid.beats[48],grid.beats[96]]){
 assert(clubFrame(t).hit>.86)
 assert(clubFrame(t+.04).low>.62)
}
assert(clubFrame(grid.beats[76]).drive<clubFrame(grid.beats[80]).drive)
assert.equal(clubFrame(grid.beats[64]).hit,0)
assert.deepEqual(new Set([16,16.5,17,17.5].map(danceCell)),new Set([0,1,2,3]))
console.log('PASS club music · 128 beats, breaks, 4 cells, 20 loops')

// Exercise the real instance transforms without constructing the renderer.
for(const high of [false,true])for(const mild of [false,true])for(const reduced of [false,true]){
 const group=new Group()
 const rig=clubRig(group,{put(){}},high,{mild,reduced})
 const [shaft,pool]=group.children.filter(m=>m.isInstancedMesh)
 const floor=group.children.find(m=>m.geometry.attributes.position.getY(0)<-3)
 const y=floor.geometry.attributes.position.getY(0)
 assert(y>-3.555&&y<-3.54)
 assert.equal(floor.geometry.index.count,6)
 assert.equal(Boolean(floor.material.defines.FULL_DECK),high)
 assert.equal(pool.count,high?10:5)
 const u=floor.material.uniforms
 const advance=(time,turn=0)=>{
  const music=clubFrame(time)
  rig(music.beat*2*Math.PI,turn,1,music)
  return [...shaft.instanceMatrix.array,...pool.instanceMatrix.array]
 }
 const start=advance(0),end=advance(grid.loop-1e-6)
 assert(end.every((x,i)=>Math.abs(x-start[i])<.0001))
 for(const a of [...u.phase.value,...u.bands.value])assert(Math.abs(1-Math.cos(a))<1e-8)
 const version=shaft.instanceMatrix.version
 const loud=advance(grid.beats[96])
 if(reduced){
  assert.deepEqual(loud,start)
  assert.equal(shaft.instanceMatrix.version,version)
  assert.equal(u.low.value,.5)
  assert.equal(u.air.value,.5)
  assert.equal(u.pulse.value,0)
 }else{
  assert.notDeepEqual(loud,start)
  assert(Math.abs(u.pulse.value-clubFrame(grid.beats[96]).hit*(mild?.28:1))<1e-8)
 }
 const axis=new Matrix4(),spot=new Matrix4()
 for(let i=0;i<pool.count;i++){
  shaft.getMatrixAt(i,axis)
  pool.getMatrixAt(i,spot)
  const foot=new Vector3(0,-1,0).applyMatrix4(axis)
  assert(foot.distanceTo(new Vector3().setFromMatrixPosition(spot))<.00001)
 }
 const frozen=advance(79,1),stop=pool.instanceMatrix.version
 assert.deepEqual(advance(80,1),frozen)
 assert.equal(pool.instanceMatrix.version,stop)
}
console.log('PASS club rig · 8 profiles, loop, beam contacts, reduced and stopped uploads')
