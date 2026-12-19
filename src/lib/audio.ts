import {handling,passage} from './objects-foley'
import {fanfare} from './award-sounds'
import {pitches as scale,voice,panFor} from './groove'
import {tidalLoop,movement} from './tactile'
import {base} from './catalog'
type Cue='home'|'mirror'|'threat'
let ctx:AudioContext,main:GainNode,fxBus:GainNode,music:GainNode,filter:BiquadFilterNode,level:GainNode
const input:GainNode[]=[],meters:AnalyserNode[]=[]
export const levels=[.74,.72,.68,.78,.62]
const samples=new Float32Array(1024)
export const monitorFrames=[new Float32Array(1024),new Float32Array(1024)]
export type MonitorMode='stereo'|'mono'|'left'|'right'
const matrix:GainNode[]=[]
let audition:MonitorMode|undefined
export function monitorMode(){
 return audition??(controls.mono?'mono':'stereo')
}
// Gains are ordered by output. A mono sum uses half of each input.
function route(){
 if(!ctx)return
 const mode=monitorMode()
 const targets=mode==='mono'?[.5,.5,.5,.5]:[Number(mode!=='right'),0,0,Number(mode!=='left')]
 matrix.forEach((g,i)=>g.gain.setTargetAtTime(targets[i],ctx.currentTime,.009))
}
export function solo(mode?:MonitorMode){
 audition=mode
 route()
}
export const peaks=[0,0,0,0,0,0]
let instrument:GainNode,lastRead=0
export function readStereo(){
 const now=performance.now()
 if(!ctx||now-lastRead<14)return peaks
 const tail=Math.exp(-(now-lastRead)/125)
 lastRead=now
 for(let ch=0;ch<meters.length;ch++){
  const data=monitorFrames[ch]??samples
  meters[ch].getFloatTimeDomainData(data)
  let v=peaks[ch]*tail
  for(let i=0;i<samples.length;i++)v=Math.max(v,Math.abs(data[i])*4)
  peaks[ch]=Math.min(1,v)
 }
 return peaks
}
let cue:Cue='home',start=0,revision=0,active=false
let source:AudioBufferSourceNode|undefined,gain:GainNode|undefined
const buffers=new Map<Cue,Promise<AudioBuffer>>()
let mirrorRequest:AbortController|undefined
async function loadCue(name:Cue){
 const request=name==='mirror'?new AbortController():undefined
 if(request)mirrorRequest=request
 const response=await fetch(base+'audio/'+name+'.mp3',{signal:request?.signal})
 if(!response.ok)throw Error('audio')
 request?.signal.throwIfAborted()
 const bytes=await response.arrayBuffer()
 if(request){
  request.signal.throwIfAborted()
  // decodeAudioData cannot be cancelled. A rapid re-entry can reuse this
  // pending promise, but only the latest transport revision may play it.
  mirrorRequest=undefined
 }
 return ctx.decodeAudioData(bytes)
}
export const controls={music:.48,fx:.32,gain:levels[4],cutoff:16500,mono:false}
let suspending:{audio:AudioContext;pending:Promise<void>}|undefined
function syncVisibility(audio:AudioContext){
 const hide=Boolean(document.hidden)
 if(audio.state==='closed'||(hide?suspending?.audio===audio:audio.state==='running'))return
 const pending=hide?audio.suspend():audio.resume()
 suspending=hide?{audio,pending}:undefined
 const release=()=>{if(suspending?.pending===pending)suspending=undefined}
 // A fast tab switch can finish before the audio thread acknowledges
 // suspend(). Recheck only on a visibility reversal, never loop on denied
 // playback or let an old context wake its replacement.
 void pending.then(()=>{
  release()
  if(ctx===audio&&hide!==Boolean(document.hidden))syncVisibility(audio)
 },release)
}
function init(){
 const replace=ctx?.state==='closed'
 if(!ctx||replace){
 if(replace){
  ++revision;start=0;source=gain=coast=undefined
  input.length=matrix.length=meters.length=0
 }
 ctx=new AudioContext()
 main=ctx.createGain();main.gain.value=.82;main.connect(ctx.destination)
 fxBus=ctx.createGain();fxBus.connect(main);music=ctx.createGain();filter=ctx.createBiquadFilter()
 level=ctx.createGain();music.connect(filter).connect(level)
 instrument=ctx.createGain();instrument.connect(filter)
 for(let i=0;i<4;i++){const fader=ctx.createGain();fader.connect(instrument);input.push(fader)}
 // Monitor controls stay after the music/instrument mix. UI sounds and
 // the independent game bus must remain unaffected by an A/B comparison.
 const pair=ctx.createChannelSplitter(2),stereo=ctx.createChannelMerger(2)
 level.channelCountMode='explicit';level.channelCount=2
 level.connect(pair)
 for(let i=0;i<2;i++){
  const meter=ctx.createAnalyser();meter.fftSize=samples.length
  for(let ch=0;ch<2;ch++){
   const gate=ctx.createGain();gate.gain.value=0
   pair.connect(gate,ch);gate.connect(meter);matrix.push(gate)
  }
  meter.connect(stereo,0,i);meters.push(meter)
 }
 stereo.connect(main)
 for(const channel of input){
  const meter=ctx.createAnalyser();meter.fftSize=samples.length
  channel.connect(meter);meters.push(meter)
 }
 update()
 if(replace){
  if(seaPosition)tide(seaPosition,seaDepth)
  if(active)void play(cue)
 }
 }
 if(!document.hidden||ctx.state==='running')syncVisibility(ctx)
}
export function update(){
 levels[4]=controls.gain
 if(!ctx)return
 const ramp=(p:AudioParam,v:number)=>p.setTargetAtTime(v,ctx.currentTime,.032)
 input.forEach((g,i)=>ramp(g.gain,levels[i]))
 ramp(instrument.gain,controls.fx*.72)
 ramp(music.gain,controls.music);ramp(fxBus.gain,controls.fx);ramp(level.gain,controls.gain*1.35);ramp(filter.frequency,controls.cutoff)
 route()
}
export function medalSound(id:number,rarity:number,chapter:number){
 if(!controls.fx||document.hidden||typeof AudioContext==='undefined')return
 init()
 const pcm=fanfare(id,rarity,chapter)
 const buffer=ctx.createBuffer(1,pcm.length,24000)
 buffer.copyToChannel(pcm,0)
 const cue=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
 stereo.pan.setValueAtTime(-.14,ctx.currentTime)
 stereo.pan.linearRampToValueAtTime(.32,ctx.currentTime+.34)
 cue.buffer=buffer
 cue.connect(stereo).connect(fxBus)
 cue.onended=()=>{cue.disconnect();stereo.disconnect()}
 cue.start()
}
export function fx(hz:number,pan=0,duration=.19){
 if(!controls.fx||document.hidden)return
 init()
 const osc=ctx.createOscillator(),amp=ctx.createGain(),stereo=ctx.createStereoPanner(),time=ctx.currentTime
 stereo.pan.value=Math.max(-1,Math.min(1,pan))
 osc.frequency.setValueAtTime(hz,time);osc.type=hz<110?'sine':'triangle'
 if(hz<110)osc.frequency.exponentialRampToValueAtTime(hz*.52,time+duration*.75)
 amp.gain.setValueAtTime(0,time);amp.gain.linearRampToValueAtTime(.21,time+.009);amp.gain.exponentialRampToValueAtTime(.0001,time+duration+.01)
 osc.connect(amp).connect(stereo).connect(fxBus);osc.start();osc.stop(time+duration+.05)
}
let mechanical:AudioBufferSourceNode|undefined
// Shared FX bus keeps the level, mute and tab lifecycle identical to
// the studio. Preserve separate stop envelopes when a turn interrupts play.
export function memorySound(kind:'ring'|'tape',side?:0|1){
 if(document.hidden||!controls.fx)return
 init()
 const pcm=side===undefined?handling(kind,ctx.sampleRate):passage(side,ctx.sampleRate)
 const buffer=ctx.createBuffer(1,pcm.length,ctx.sampleRate)
 buffer.copyToChannel(pcm,0)
 const source=ctx.createBufferSource(),trim=ctx.createGain(),pan=ctx.createStereoPanner()
 source.buffer=buffer;pan.pan.value=kind==='ring'?.17:-.07
 source.connect(trim).connect(pan).connect(fxBus)
 const start=ctx.currentTime
 let stopped=false
 source.onended=()=>{source.disconnect();trim.disconnect();pan.disconnect();stopped=true}
 source.start(start)
 return {
  seconds:()=>Math.min(buffer.duration,ctx.currentTime-start),
  stop(){
   if(stopped)return
   stopped=true
   trim.gain.setTargetAtTime(0,ctx.currentTime,.007)
   source.stop(ctx.currentTime+.046)
  }
 }
}
let coast: {source:AudioBufferSourceNode,gain:GainNode,air:BiquadFilterNode}|undefined
export function hushSea(){
 seaPosition=undefined
 if(!coast)return
 coast.gain.gain.setTargetAtTime(0,ctx.currentTime,.054)
 coast.source.stop(ctx.currentTime+.31);coast=undefined
}
let water:AudioBuffer|undefined
type SeaPosition='inside'|'window'|'balcony'|'away'
let seaPosition:SeaPosition|undefined,seaDepth=0
export function tide(where:SeaPosition,depth=where==='away'?1:0){
 seaPosition=where
 seaDepth=where==='away'?Math.min(1,Math.max(0,depth)):0
 if(!coast&&where==='away')return
 const volume={inside:.21,window:.59,balcony:1,away:1-seaDepth*seaDepth}[where]
 // Only filter the loop of surf, keeping the score, impacts and studio
 // controls independent. The sound closes before the water covers the lens.
 const hz={inside:1670,window:7650,balcony:15900,away:15900*Math.pow(.021,seaDepth)}[where]
 init()
 if(coast){
  const lag=where==='away'?.033:.13
  coast.gain.gain.setTargetAtTime(volume,ctx.currentTime,lag)
  coast.air.frequency.setTargetAtTime(hz,ctx.currentTime,lag)
  return
 }
 if(!water){
  const rate=24000
  water=ctx.createBuffer(2,rate*11,rate)
  for(const side of [0,1] as const)tidalLoop(water.getChannelData(side),rate,side)
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain(),air=ctx.createBiquadFilter()
 air.type='lowpass';air.frequency.value=hz;air.Q.value=-3
 source.buffer=water;source.loop=true;source.connect(air).connect(gain).connect(fxBus)
 gain.gain.value=0;gain.gain.setTargetAtTime(volume,ctx.currentTime,.12)
 source.onended=()=>{
  source.disconnect();air.disconnect();gain.disconnect()
  if(coast?.source===source)coast=undefined
 }
 source.start()
 coast={source,gain,air}
}
export function touchSound(id:string,opening:boolean,hz:number){
 if(id==='sash')tide(opening?'window':'inside')
 if(id!=='sash'&&id!=='window'&&id!=='chair'&&id!=='phone'&&id!=='fan'&&id!=='mic'&&id!=='buds'&&id!=='ath'&&id!=='aiaiai'&&id!=='desk'){fx(hz);return}
 if(!controls.fx||document.hidden)return
 init()
 const samples=movement(id,opening,ctx.sampleRate)
 const sound=ctx.createBuffer(1,samples.length,ctx.sampleRate)
 sound.copyToChannel(samples,0)
 const source=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
 source.buffer=sound;stereo.pan.value=id==='fan'?-.37:id==='mic'?.14:id==='ath'?-.16:id==='aiaiai'?-.28:0
 source.connect(stereo).connect(fxBus)
 if(mechanical)mechanical.stop()
 mechanical=source
 source.onended=()=>{source.disconnect();stereo.disconnect();if(mechanical===source)mechanical=undefined}
 source.start()
}
export function scoreBus(){
 if(document.hidden||!controls.music)return
 init()
 return {ctx,bus:music}
}
// Use the same filter, monitors and master gain as the studio instruments.
export function keyboardBus(){
 if(document.hidden)return
 init()
 return {ctx,bus:instrument}
}
export function switchBus(){
 if(document.hidden||!controls.fx)return
 init()
 return {ctx,bus:fxBus}
}
export function keyboardNote(index:number){
 if(!Number.isInteger(index)||index<0||index>=scale.length)return
 // The labelled notes form D natural minor, independently of the Push row transposition.
 fx(440*2**((50+scale[index]-69)/12),(index-3.5)/9,.88)
}
function fade(seconds:number){
 if(!gain||!source)return
 const now=ctx.currentTime
 gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(0,now+seconds);source.stop(now+seconds+.01);source=undefined;gain=undefined
}
export function playing(){return active}
export function transport(){
 if(!active||!source?.buffer)return
 return {time:(ctx.currentTime-start)%source.loopEnd,duration:source.loopEnd,buffer:source.buffer}
}
export async function play(next:Cue=cue,on=true){
 if(ctx?.state==='closed'){active=false;init()}
 cue=next;active=on;const token=++revision
 if(mirrorRequest&&(!on||next!=='mirror')){
  mirrorRequest.abort();mirrorRequest=undefined
  buffers.delete('mirror')
 }
 document.dispatchEvent(new Event('cm:music'))
 if(!on){fade(.22);return}
 init()
 const pending=buffers.get(next)??loadCue(next)
 buffers.set(next,pending)
 try{
 const b=await pending
 // Only the playing source needs to retain this transition, through its fade.
 if(next==='mirror'&&buffers.get(next)===pending)buffers.delete(next)
 if(token!==revision)return
 const now=ctx.currentTime,delay=source?1.5:.25
 fade(delay);if(!start)start=now
 source=ctx.createBufferSource();gain=ctx.createGain();source.buffer=b;source.loop=true;source.loopEnd=Math.min(48,b.duration)
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+delay)
 const track=source,level=gain
 track.onended=()=>{track.disconnect();level.disconnect()}
 source.connect(gain).connect(music);source.start(now,(now-start)%source.loopEnd)
 }catch{
  if(buffers.get(next)===pending){
   buffers.delete(next)
   if(next==='mirror')mirrorRequest=undefined
  }
  if(token===revision){active=false;document.dispatchEvent(new Event('cm:music'))}
 }
}
export function mix(next:Cue){if(next!==cue){cue=next;if(active)void play(next)}}
export function toggle(){void play(cue,!active)}
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return
 if(document.hidden)syncVisibility(ctx)
 else init()
})
function wakeAudio(){if(ctx&&ctx.state!=='running')init()}
window.addEventListener('pageshow',wakeAudio)
window.addEventListener('focus',wakeAudio)
window.addEventListener('pointerdown',wakeAudio,{passive:true,capture:true})
window.addEventListener('keydown',wakeAudio,true)

// Reuse the context unlocked by the visitor's gesture, also on iOS.
export function gameContext(){init();return ctx}

const kit=new Map<number,AudioBuffer>()
let shade=-1
export function strike(n:number,tone:number,gain:number,at?:number){
 if(!controls.fx||document.hidden||!gain)return
 init()
 if(tone!==shade){kit.clear();shade=tone}
 let clip=kit.get(n)
 if(!clip){
  const data=voice(n,tone,ctx.sampleRate)
  clip=ctx.createBuffer(1,data.length,ctx.sampleRate);clip.copyToChannel(data,0);kit.set(n,clip)
 }
 const player=ctx.createBufferSource(),trim=ctx.createGain(),pan=ctx.createStereoPanner()
 player.buffer=clip;trim.gain.value=gain;pan.pan.value=panFor(n)
 player.connect(trim).connect(pan).connect(input[(n-1)>>4])
 player.onended=()=>{player.disconnect();trim.disconnect();pan.disconnect()}
 player.start(at??ctx.currentTime)
 return Object.assign(player,{release(){
  const time=ctx.currentTime
  trim.gain.cancelScheduledValues(time)
  trim.gain.setTargetAtTime(0,time,.003)
  player.stop(time+.018)
 }})
}
