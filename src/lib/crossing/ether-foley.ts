import type {World} from './api'
import type {Vector3} from 'three'
import {bearing} from './foley.ts'

type Cue='leaf'|'close'|'glass'
const spans={leaf:.294,close:.168,glass:.344}
const {sin,PI,exp,min}=Math
const rate=22050,tau=2*PI

// Render once per material. One source contains the entire gesture,
// including the soft impact, so no delayed note can escape a pause.
function material(audio:NonNullable<World['audio']>,kind:Cue){
 const buffer=audio.ctx.createBuffer(1,Math.ceil(rate*spans[kind]),rate)
 const out=buffer.getChannelData(0),grain=audio.noise.getChannelData(0)
 let slow=0,fast=0
 for(let i=0;i<out.length;i++){
  const t=i/rate,x=grain[i%grain.length]
  const edge=min(1,t/.005,(out.length-1-i)/(rate*.012))
  if(kind==='glass'){
   // A fingertip on a thin glass rim, distinct from the collection chime.
   const a=tau*493.88*t
   out[i]=edge*(.047*sin(a)*exp(-11*t)+.024*sin(a*2.39)*exp(-19*t)+
    .011*sin(a*3.86)*exp(-27*t)+.021*x*exp(-155*t))
   continue
  }
  // Dry fibres rise in pitch as the sheet rolls over the glove. The
  // second, lower impulse is the trailing edge settling against the palm.
  const close=kind==='close',u=t/spans[kind],curl=sin(PI*u)
  fast+=(.31+.52*curl)*(x-fast);slow+=(.054+.17*curl)*(x-slow)
  const grainEdge=fast-slow,at=t-(close?.064:.209)
  const rasp=close?.08*(1-u):(.054+.071*curl)*(.77+.15*sin(97*t)+.08*sin(211*t))
  const tap=at<0?0:exp(-46*at)*(.045*sin(tau*(219-420*at)*at)+.078*grainEdge*min(1,at*420))
  const y=edge*(rasp*grainEdge+tap)
  out[i]=.128*Math.tanh(y/.128)
 }
 return buffer
}

type Voice={source:AudioBufferSourceNode;gate:GainNode;pan:StereoPannerNode}
export function etherFoley(w:World){
 const audio=w.audio,clips=new Map<Cue,AudioBuffer>()
 let playing:Voice|undefined,tail:Voice|undefined,paused=false,closed=false
 let lastLeaf=-Infinity,lastGlass=-Infinity
 function release(v:Voice,stop=false){
  v.source.onended=null
  if(stop)v.source.stop()
  v.source.disconnect();v.gate.disconnect();v.pan.disconnect()
  if(playing===v)playing=undefined
  if(tail===v)tail=undefined
 }
 function hush(){
  if(!playing||!audio)return
  if(tail)release(tail,true)
  const {ctx}=audio
  if(ctx.state!=='running'){release(playing,true);return}
  const now=ctx.currentTime,until=now+.009
  tail=playing;playing=undefined
  tail.gate.gain.setValueAtTime(tail.gate.gain.value,now)
  tail.gate.gain.linearRampToValueAtTime(0,until)
  tail.source.stop(until)
 }
 function play(kind:Cue,from:number,to:number,pitch:number){
  if(closed||paused)return
  if(!audio){w.sound('click');return}
  const {ctx,fx}=audio
  if(ctx.state!=='running')return
  const now=ctx.currentTime
  if(kind==='leaf'){
   if(now-lastLeaf<.068)return
   lastLeaf=now
  }else if(kind==='glass'){
   if(now-lastGlass<.56)return
   lastGlass=now
  }
  let sample=clips.get(kind)
  if(!sample){sample=material(audio,kind);clips.set(kind,sample)}
  hush()
  const source=ctx.createBufferSource(),gate=ctx.createGain(),pan=ctx.createStereoPanner()
  source.buffer=sample;source.playbackRate.value=pitch
  gate.gain.value=w.mild?.52:.79
  pan.pan.setValueAtTime(w.reduced?(kind==='glass'?.44*from:0):from,now)
  if(!w.reduced&&from!==to)pan.pan.linearRampToValueAtTime(to,now+spans[kind]*.72)
  source.connect(gate).connect(pan).connect(fx)
  const voice=playing={source,gate,pan}
  source.onended=()=>release(voice)
  source.start(now)
 }
 function beacon(point:Vector3,id:number){
  const side=bearing(point.x-w.pos.x,point.z-w.pos.z,w.yaw)
  play('glass',side,side,id===17?.75:[1,1.125,1.25,1.5][id%4])
 }
 function turn(step:number,id:number){
  const side=Math.sign(step)*.31
  play('leaf',side,-side,.965+.017*(id%5))
 }
 function stop(){
  if(playing)release(playing,true)
  if(tail)release(tail,true)
 }
 return {beacon,turn,hush,close:()=>play('close',0,.14,1),
  pause(){paused=true;stop()},
  resume(){paused=false;lastLeaf=lastGlass=-Infinity},
  dispose(){closed=true;stop();clips.clear()}}
}
