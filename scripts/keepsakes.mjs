import {strict as assert} from 'node:assert'
import {pickup,stride,wind} from '../src/lib/lift.ts'
import {handling,passage,trace} from '../src/lib/objects-foley.ts'

for(const id of ['ring','tape']){
 for(const fps of [30,60,120]){
  let last=0
  for(let n=0;n<=fps;n++){
   const p=pickup(id,0,stride(id),n/fps)
   assert(p.yaw>=last&&p.yaw<=stride(id))
   if(p.yaw>0&&p.yaw<stride(id))assert(p.y>0)
   assert(p.opacity>=.22&&p.opacity<=1&&p.y>=0)
   last=p.yaw
  }
  const end=pickup(id,0,stride(id),1)
  assert.equal(last,stride(id))
  assert(end.y===0&&end.x===0&&end.z===0&&end.opacity===1)
 }
}
for(let n=0;n<=720;n++){
 const t=n/120
 assert.equal(wind(0,t)+wind(1,t),0)
 if(n)assert(wind(1,t)>=wind(1,t-1/120)-1e-8)
 for(const side of [0,1]){
  const y=trace(side,t)
  assert(y>=0&&y<=1)
  if(!n||n===720)assert.equal(y,0)
 }
}
for(const rate of [44100,48000]){
 const sounds=[handling('ring',rate),handling('tape',rate),passage(0,rate),passage(1,rate)]
 assert.deepEqual(sounds[2],passage(0,rate))
 const peaks=sounds.map((pcm,i)=>{
  assert.equal(pcm.length,Math.round((i<2?.88:6)*rate))
  let peak=0,power=0
  for(const sample of pcm){peak=Math.max(peak,Math.abs(sample));power+=sample**2}
  assert(peak<.95&&power/pcm.length>1e-6)
  assert(Math.abs(pcm[0])<.001&&Math.abs(pcm.at(-1))<.001)
  return peak.toFixed(3)
 })
 assert(sounds[2].some((value,i)=>Math.abs(value-sounds[3][i])>.05))
 console.log('Pickup, wind and audio OK',rate,peaks)
}
