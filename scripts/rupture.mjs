import assert from 'node:assert/strict'
import {rewindAudio} from '../src/lib/crossing/forest-rewind.ts'
// In-memory Web Audio control surface. Checks scheduling, sample content and
// node cleanup. It does not substitute for the browser playback test.
function simulation(sampleRate=48000){
 const nodes=[],voices=[],buffers=[]
 function node(){
   const obj={connected:false,connect(target){this.connected=true;this.to=target;return target},disconnect(){this.connected=false}}
   nodes.push(obj)
   return obj
 }
 function param(){return {value:1,events:[],cancelScheduledValues(t){this.events=this.events.filter(e=>e.t<t)},setTargetAtTime(v,t,d){this.events.push({v,t,d})}}}
 const ctx={sampleRate,currentTime:0,
   createBuffer(n,length,rate){
     const rows=Array.from({length:n},()=>new Float32Array(length))
     const b={length,duration:length/rate,sampleRate:rate,getChannelData:i=>rows[i]}
     buffers.push(b);return b
   },
   createGain(){return attach(node(),{gain:param()})},
   createBufferSource(){
     const src=attach(node(),{playbackRate:param(),start(time,offset){
       assert(this.buffer && this.to.to.to===fx)
       assert(offset>=0&&offset<this.buffer.duration)
       this.at=time;this.offset=offset;this.end=time+(this.buffer.duration-offset)/this.playbackRate.value
     },stop(time){ assert(this.at!==undefined);this.end=Math.min(this.end,time) }})
     voices.push(src);return src
   }
 }
 function attach(a,b){return Object.assign(a,b)}
 const fx={}
 function tick(now){ctx.currentTime=now;for(const v of voices)if(v.connected&&v.end<=now)v.onended()}
 const api=rewindAudio({ctx,fx})
 return {api,nodes,voices,buffers,tick}
}
function rms(b){
 const a=b.getChannelData(0),d=b.getChannelData(1)
 let stereo=0,mono=0,peak=0,side=0
 for(let i=0;i<b.length;i++){
  const m=(a[i]+d[i])*.5
  mono+=m*m;side+=(a[i]-d[i])**2
  stereo+=(a[i]**2+d[i]**2)*.5
  peak=Math.max(peak,Math.abs(a[i]),Math.abs(d[i]))
 }
 for(const v of [a,d]){
  assert(v.every(Number.isFinite));assert(v[0]===0);assert(Math.abs(v.at(-1))<.00001)
 }
 assert(peak<.37&&mono/stereo>.55&&side>.05)
 return [peak,Math.sqrt(stereo/b.length),mono/stereo].map(x=>+x.toFixed(5))
}
for(const [fps,sr] of [[60,44100],[30,48000],[20,96000]]){
 const {api,tick,voices,nodes,buffers}=simulation(sr)
 for(let j=0;j<=13*fps;j++){
   tick(j/fps);api.update(j/fps,false)
 }
 api.dispose();tick(14)
 assert.equal(voices.length,7)
 assert.equal(buffers.length,3)
 assert(!nodes.some(n=>n.connected))
 const [s,r,a]=buffers
 for(let j=0;j<s.length;j++)for(let ch=0;ch<2;ch++)assert.equal(s.getChannelData(ch)[j],r.getChannelData(1-ch)[s.length-1-j])
 for(const [index,at] of [0,2.08,3.36,4.2,6.3,9.43,11.34].entries()){
   const v=voices[index];assert(Math.abs(v.at-v.offset/v.playbackRate.value-at)<1e-5)
 }
 assert(voices[4].end<=8.66001&&voices[5].at>=9.43&&voices[6].end<12.95)
 rms(s);rms(a)
}
for(const mild of [true,false]){
 const {api,tick,voices,nodes}=simulation()
 tick(10);api.update(6.6,mild)
 assert.equal(voices.length,1);assert.equal(nodes[0].gain.events[0].v,mild?.42:1)
 assert.equal(nodes[0].gain.events.at(-1).v,0)
 tick(21);api.update(6.62,mild)
 assert.equal(voices.length,2)
 assert(Math.abs(voices[1].offset-.32)<.00001)
 tick(21.063);api.update(9.49,mild)
 assert.equal(voices.length,3)
 assert(Math.abs(voices[2].offset-.0708)<.00001)
 tick(21.131);api.dispose();api.dispose()
 tick(21.19);api.update(10,mild)
 assert.equal(voices.length,3);assert(!nodes.some(n=>n.connected))
}
const none=rewindAudio(undefined);none.update(1,true);none.dispose()
for(const x of [NaN,Infinity,-1,12.95,23]){
 const {api,voices,nodes}=simulation()
 api.update(x,false);assert.equal(voices.length,0);assert(!nodes.some(n=>n.connected))
}
console.log('PASS gain, pause, offset, skip, cleanup, no-audio and invalid inputs')

import * as T from 'three'
import {orbitState,earthLayers,ejecta} from '../src/lib/crossing/forest-orbit.ts'
const turn=4.79,end=8.75
for(const aspect of [.29,393/852,1,16/9,3]){
 const group=new T.Group()
 const burst=ejecta(group,aspect>=1,()=>T.MathUtils.seededRandom(),'')
 for(let i=0;i<=120;i++){
  const before=orbitState(turn*i/120,aspect)
  const after=orbitState(end-(end-turn)*i/120,aspect)
  for(const key in before)assert(Math.abs(before[key]-after[key])<1e-10,key)
  assert(before.distance>10)
  if(i===0||i===120)assert.equal(before.split,i/120)
  burst(before,false)
  group.updateMatrixWorld()
  for(const obj of group.children)assert(obj.matrixWorld.elements.every(Number.isFinite))
 }
 for(const obj of group.children){
  for(const a of Object.values(obj.geometry.attributes))assert(a.array.every(Number.isFinite))
  assert(obj.visible)
  obj.geometry.dispose();obj.material.dispose()
 }
}
assert(orbitState(turn,.46).distance>orbitState(turn,1.67).distance)
const pending=[],loaded=[]
const prototype=T.TextureLoader.prototype
const load=prototype.load
prototype.load=(url,resolve,_,reject)=>{pending.push({url,resolve,reject})}
try{
 const base='/camera-mia/',fallback=new T.Texture(),day=new T.Texture()
 const renderer={initTexture(texture){loaded.push(texture)}}
 const maps=earthLayers(base,true,fallback)
 assert(!pending.length)
 maps.request();maps.request()
 assert.deepEqual(pending.map(p=>p.url),['/camera-mia/orbit/earth_daymap.webp','/camera-mia/orbit/earth_clouds.webp'])
 pending[0].resolve(day);pending[1].reject()
 maps.advance(.8)
 assert.equal(maps.uniforms.useMap.value,1)
 assert.equal(maps.uniforms.useClouds.value,0)
 assert.equal(day.colorSpace,T.SRGBColorSpace)
 maps.warm(renderer);assert.deepEqual(loaded,[fallback])
 maps.warm(renderer);maps.warm(renderer);assert.deepEqual(loaded,[fallback,day])
 maps.close()
 const late=earthLayers(base,false,fallback)
 late.request();late.close();late.request()
 assert.equal(pending.length,4)
 let disposed=0
 for(const item of pending.slice(2)){
  const tex=new T.Texture()
  tex.addEventListener('dispose',()=>disposed++)
  item.resolve(tex)
 }
 assert.equal(disposed,2)
 late.warm(renderer)
 assert.equal(loaded.length,2)
 assert.equal(late.uniforms.day.value,null)
 fallback.dispose();day.dispose()
}finally{prototype.load=load}
console.log('PASS reversible orbit, ejecta, partial preload and late texture disposal')
