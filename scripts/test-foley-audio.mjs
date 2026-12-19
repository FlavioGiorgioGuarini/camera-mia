import {chromium,webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import assert from 'node:assert/strict'
import {bearing} from '../src/lib/crossing/foley.ts'

for(let i=0;i<32;i++){
 const y=i*Math.PI/16
 assert(Math.abs(bearing(Math.cos(y),-Math.sin(y),y)-.88)<1e-6)
 assert(Math.abs(bearing(Math.sin(y),Math.cos(y),y))<1e-6)
 assert(Math.abs(bearing(Math.cos(y),-Math.sin(y),y+Math.PI)+.88)<1e-6)
}
assert.equal(bearing(0,0,0),0)
const source=stripTypeScriptTypes(readFileSync('src/lib/crossing/foley.ts','utf8'))
const safari=process.env.CM_ENGINE==='webkit'
const b=await (safari?webkit:chromium).launch({executablePath:safari?undefined:process.env.CHROMIUM_PATH})
try{
 const page=await b.newPage()
 const data=await page.evaluate(async script=>{
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  const {effects}=await import(url)
  URL.revokeObjectURL(url)
  const rows=[]
  for(const key of ['chime','click','step','impact','pulse','growl','rush']){
   const rate=44100
   const c=new OfflineAudioContext(2,rate*3,rate)
   const play=effects(c,c.destination)
   play.play(key,.7)
   const buffer=await c.startRendering()
   let peak=0,l=0,r=0
   const a=buffer.getChannelData(0),d=buffer.getChannelData(1)
   for(let i=0;i<a.length;i++){
    peak=Math.max(peak,Math.abs(a[i]),Math.abs(d[i]))
    l+=a[i]*a[i];r+=d[i]*d[i]
   }
   rows.push({key,peak,ratio:r/l})
  }
  const rate=48000,c=new OfflineAudioContext(2,rate*2,rate)
  const buffers=new Set(),sources=[]
  const create=c.createBufferSource.bind(c)
  c.createBufferSource=()=>{
   const node=create();sources.push(node);return node
  }
  const fx=effects(c,c.destination)
  fx.play('rush',-.6)
  fx.play('rush',-.2)
  const pause=c.suspend(.47).then(async()=>{fx.stop();await c.resume()})
  const buffer=await c.startRendering()
  await pause
  sources.forEach(s=>buffers.add(s.buffer))
  const tail=buffer.getChannelData(0).subarray(.5*rate)
  return {rows,tail:tail.some(v=>Math.abs(v)>1e-6),buffers:buffers.size,sources:sources.length}
 },source)
 for(const {key,peak,ratio} of data.rows){
  assert(peak>.025&&peak<.66,key+' peak '+peak)
  assert(ratio>10&&ratio<22,key+' pan '+ratio)
 }
 assert.equal(data.sources,2)
 assert.equal(data.buffers,1)
 assert.equal(data.tail,false)
 console.log('PASS ·',safari?'WebKit':'Chromium','32 rotations, stereo, 7 cues, cache and pause at 48 kHz',
  data.rows.map(({key,peak})=>key+' '+peak.toFixed(3)).join(', '))
}finally{await b.close()}
