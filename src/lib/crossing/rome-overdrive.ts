import type {World} from './api'
import {base} from '../base'

// DIABLO OVERDRIVE. Seconds from the original 175 BPM, 4/4 master.
// Keep the cut list in code so the sequence works without network or Web Audio.
export const cues={
 silhouette:0,macro:1.371429,paint:2.742857,orbit:4.114286,rims:5.485714,
 tailLights:6.857143,popUp:8.228571,doorOpen:10.971429,enter:13.714286,
 doorClose:16.457143,dashboard:17.828571,needles:19.2,ignition:21.942857,
 acceleration:22.285714,gameplay:23.314286
} as const
const loopEnd=109.714286
const bounded=(n:number)=>Math.max(0,Math.min(1,n))
export function beat(t:number){
 const phase=Math.max(t,0)*175/60
 // JSON cut times round to microseconds on either side of the beat.
 const f=phase-Math.floor(phase)
 return f<.000002||f>.999998?1:Math.exp(-7*f)*(1-f)
}

function prepare(buffer:AudioBuffer){
 const rate=buffer.sampleRate,start=Math.round(cues.ignition*rate),end=Math.round(loopEnd*rate)
 const n=Math.round(.065*rate)
 if(!buffer.numberOfChannels||n<2||start<n||buffer.length<end)throw Error('Incomplete Overdrive score')
 // Bake the pre-roll once into a private decoded buffer. No shortening the lap.
 for(let c=0;c<buffer.numberOfChannels;c++){
  const samples=buffer.getChannelData(c)
  for(let i=0;i<n;i++){
   const j=end-n+i,g=.5-.5*Math.cos(Math.PI*i/(n-1))
   samples[j]+=g*(samples[start-n+i]-samples[j])
  }
 }
 return {buffer,start:start/rate,end:end/rate}
}

export function overdrive(w:World,offset:number){
 const audio=w.audio,ctx=audio?.ctx,bus=audio?.musicBus
 const abort=new AbortController(),deadline=performance.now()+1650
 let loaded:ReturnType<typeof prepare>|undefined
 let settled=!ctx||!bus,finished=false
 let cursor=Number.isFinite(offset)?Math.max(0,offset):0
 let active:{node:AudioBufferSourceNode;level:GainNode;eq:BiquadFilterNode;origin:number}|undefined
 let lastGear=0,shift=-1,previousGain=-1,previousEq=0
 async function load(){
  if(!ctx||!bus||ctx.state==='closed')return
  for(const ext of ['opus','m4a']){
   if(abort.signal.aborted)return
   try{
    const response=await fetch(base+'crossing/diablo/diablo.'+ext,{signal:abort.signal})
    if(!response.ok)continue
    const raw=await response.arrayBuffer()
    if(abort.signal.aborted)return
    const decoded=await ctx.decodeAudioData(raw)
    if(!abort.signal.aborted)loaded=prepare(decoded)
    return
   }catch{/* Unsupported codec, failed request or incomplete decode. */}
  }
 }
 void load().finally(()=>{settled=true})
 const ready=()=>settled||finished||performance.now()>=deadline
 const time=()=>active&&ctx?Math.max(cursor,ctx.currentTime-active.origin):cursor
 function release(fade:number){
  const voice=active
  if(!voice||!ctx)return
  cursor=time()
  active=undefined
  const now=ctx.currentTime,dt=ctx.state==='running'?fade:0
  const gain=voice.level.gain
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(gain.value,now)
  gain.linearRampToValueAtTime(0,now+dt)
  voice.node.stop(now+dt)
  if(!dt){voice.node.disconnect();voice.eq.disconnect();voice.level.disconnect()}
 }
 function start(){
  if(!ctx||!bus||!loaded||active||finished||ctx.state!=='running')return
  const {buffer,start,end}=loaded
  const node=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),level=ctx.createGain()
  eq.type='peaking';eq.frequency.value=185;eq.Q.value=.82;eq.gain.value=0
  level.gain.value=0
  node.buffer=buffer;node.loop=true;node.loopStart=start;node.loopEnd=end
  node.connect(eq);eq.connect(level);level.connect(bus)
  node.onended=()=>{
   node.disconnect();eq.disconnect();level.disconnect()
   if(active?.node===node)active=undefined
  }
  const now=ctx.currentTime
  const seek=cursor<end?cursor:start+(cursor-start)%(end-start)
  node.start(now,seek)
  active={node,level,eq,origin:now-cursor}
  previousGain=-1;previousEq=0
 }
 function finishOnce(fade:number){
  if(finished)return
  finished=true
  abort.abort()
  release(fade)
  loaded=undefined
 }
 function tick(mediaDt:number,kph:number,gear:number,throttle:boolean,finish:number,chase:boolean){
  if(finished)return cursor
  if(active&&ctx?.state!=='running')release(0)
  // Follow the audio clock continuously across laps. Fall back to the foreground
  // media clock before decode, with no audio, and during context interruptions.
  cursor=active?time():cursor+(Number.isFinite(mediaDt)?Math.max(0,mediaDt):0)
  if(finish>=1){finishOnce(.065);return cursor}
  start()
  if(!active||!ctx)return cursor
  const speed=bounded(kph/600),now=ctx.currentTime
  if(chase&&lastGear>0&&gear!==lastGear)shift=cursor
  lastGear=gear
  // Create space for the engine and gearbox, without pitch-shifting the score.
  // The shared music bus handles voice ducking, mute and user volume.
  const clutch=bounded(1-(cursor-shift)/.24)
  const ignition=bounded(1-Math.abs(cursor-cues.ignition-.2)/.73)
  const drive=chase?(.46+.14*speed-(throttle?.038:0)):.55
  const gain=drive*(1-.33*ignition-.22*clutch)*Math.cos(bounded(finish)*Math.PI/2)
  const notch=-4*ignition-(chase?1+2*speed+(throttle?1.2:0)+clutch:0)
  if(Math.abs(gain-previousGain)>.002){
   active.level.gain.setTargetAtTime(gain,now,previousGain<0?.012:gain<previousGain?.025:.083)
   previousGain=gain
  }
  if(Math.abs(notch-previousEq)>.06){
   active.eq.gain.setTargetAtTime(notch,now,.04)
   previousEq=notch
  }
  return cursor
 }
 return {ready,tick,time,
  skip(){if(!finished&&time()<cues.gameplay){release(.018);cursor=cues.gameplay}},
  pause(){release(.012)},dispose(){finishOnce(.015)}}
}
