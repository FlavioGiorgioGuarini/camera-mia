import assert from 'node:assert/strict'
import {leviathanCall} from '../src/lib/abyss-voice.ts'

// Inspect the source before the game's position-dependent low-pass,
// stereo panner, FX gain and global fader. No device or network required.
const ctx={createBuffer(ch,n,sampleRate){
 assert.equal(ch,1)
 const pcm=new Float32Array(n)
 return {sampleRate,getChannelData:()=>pcm}
}}
for(const dying of [false,true]){
 const b=leviathanCall(ctx,dying),rate=b.sampleRate,x=b.getChannelData(0)
 assert.equal(x.length,rate*(dying?2.4:1.68))
 assert(Math.abs(x[0])===0)
 assert(Math.abs(x.at(-1))<.0005)
 let peak=0,power=0,dc=0
 for(const a of x){peak=Math.max(peak,Math.abs(a));power+=a*a;dc+=a}
 const rms=Math.sqrt(power/x.length)
 assert(peak>.4&&peak<.58&&rms>.095&&rms<.19)
 assert(Math.abs(dc/x.length)<.001)
 // Count energy in distinct bands on the open and closing calls. The
 // vocal resonances should survive small speakers and a mono downmix.
 const band=(hz,d=.2)=>{
  let sum=0
  for(let k=0;k<8;k++){
   let c=0,s=0
   const len=rate*.08
   for(let j=0;j<len;j++){
    const a=2*Math.PI*hz*j/rate
    const sample=x[Math.floor(x.length*d)+k*len+j]*(1-Math.cos(2*Math.PI*j/len))
    c+=Math.cos(a)*sample;s+=Math.sin(a)*sample
   }
   sum+=(c*c+s*s)/(len*len)
  }
  return sum
 }
 const powerIn=(lo,hi)=>{
  let out=0
  for(let f=lo;f<=hi;f+=12.5)out+=band(f)
  return out
 }
 const bass=powerIn(37.5,162.5),mid=powerIn(200,850),air=powerIn(925,2000)
 assert(bass>.001&&mid>.001&&air>.00001)
 assert.deepEqual(x,leviathanCall(ctx,dying).getChannelData(0))
 console.log('PASS ·',dying?'sink':'roar',{peak,rms,bass,mid,air})
}
