import {sceneFetch} from './scene-fetch'
import type {World} from './api'
import {base} from '../base'

// Phonk Aggressive Drift Night. The audio and render clocks share one
// timeline, including the 50-bar loop. Keep the two codecs on identical cuts.
export const cues={
 silhouette:0,
 macro:1.736786,
 paint:2.593429,
 orbit:3.450071,
 rims:4.306683,
 tailLights:5.163295,
 popUp:6.019906,
 doorOpen:6.876518,
 enter:8.591335,
 doorClose:10.306152,
 dashboard:11.16142,
 needles:12.016687,
 ignition:12.871955,
 acceleration:13.299589,
 gameplay:13.727223
} as const
const loopStart=13.71322917,loopEnd=99.40604167
const bounded=(n:number)=>Math.max(0,Math.min(1,n))
const grid=[
 0.0235,0.451821,0.880143,1.308464,1.736786,2.165107,2.593429,3.02175,
 3.450071,3.878377,4.306683,4.734989,5.163295,5.5916,6.019906,6.448212,
 6.876518,7.305222,7.733926,8.162631,8.591335,9.020039,9.448743,9.877448,
 10.306152,10.733786,11.16142,11.589054,12.016687,12.444321,12.871955,13.299589,
 13.727223,14.155834,14.584444,15.013055,15.441665,15.870276,16.298886,16.727497,
 17.156107,17.584694,18.013281,18.441868,18.870455,19.299042,19.727629,20.156217,
 20.584804,21.013359,21.441915,21.870471,22.299027,22.727583,23.156138,23.584694,
 24.01325,24.44215,24.871049,25.299949,25.728848,26.157748,26.586647,27.015547,
 27.444446,27.872846,28.301246,28.729645,29.158045,29.586444,30.014844,30.443243,
 30.871643,31.299941,31.728239,32.156537,32.584835,33.013133,33.441431,33.869729,
 34.298027,34.726559,35.155092,35.583624,36.012156,36.440689,36.869221,37.297753,
 37.726286,38.154748,38.58321,39.011672,39.440134,39.868596,40.297058,40.72552,
 41.153982,41.582335,42.010688,42.43904,42.867393,43.295746,43.724098,44.152451,
 44.580804,45.009539,45.438275,45.86701,46.295746,46.724481,47.153217,47.581952,
 48.010688,48.43936,48.868033,49.296706,49.725379,50.154052,50.582725,51.011398,
 51.440071,51.868143,52.296214,52.724286,53.152357,53.580429,54.0085,54.436571,
 54.864643,55.293121,55.721598,56.150076,56.578554,57.007031,57.435509,57.863987,
 58.292464,58.720692,59.14892,59.577147,60.005375,60.433603,60.86183,61.290058,
 61.718286,62.146732,62.575179,63.003625,63.432071,63.860518,64.288964,64.717411,
 65.145857,65.574405,66.002953,66.431501,66.860049,67.288597,67.717145,68.145693,
 68.574241,69.002945,69.43165,69.860354,70.289058,70.717762,71.146467,71.575171,
 72.003875,72.432548,72.861221,73.289894,73.718567,74.14724,74.575913,75.004586,
 75.433259,75.861198,76.289136,76.717075,77.145013,77.572952,78.000891,78.428829,
 78.856768,79.285136,79.713504,80.141873,80.570241,80.998609,81.426978,81.855346,
 82.283714,82.712395,83.141076,83.569757,83.998437,84.427118,84.855799,85.28448,
 85.713161,86.140693,86.568225,86.995758,87.42329,87.850823,88.278355,88.705887,
 89.13342,89.561483,89.989547,90.41761,90.845674,91.273738,91.701801,92.129865,
 92.557929,92.986562,93.415196,93.84383,94.272464,94.701098,95.129732,95.558366,
 95.987,96.415821,96.844643,97.273464,97.702286,98.131107,98.559929,98.98875
]
export type CueSheet=Record<keyof typeof cues,number>
export type Score={
 cues:CueSheet
 grid:readonly number[]
 loopStart:number
 loopEnd:number
 read?:(signal:AbortSignal)=>Promise<ArrayBuffer>
}
export const standard:Score={cues,grid,loopStart,loopEnd}

export function beat(t:number,track:Score=standard){
 const {loopStart,loopEnd,grid}=track
 const pos=t<loopEnd?t:loopStart+(t-loopStart)%(loopEnd-loopStart)
 let lo=0,hi=grid.length
 while(lo<hi){
  const mid=(lo+hi)>>>1
  if(grid[mid]<=pos+.000001)lo=mid+1
  else hi=mid
 }
 if(!lo)return 0
 const f=bounded((pos-grid[lo-1])/((grid[lo]??loopEnd)-grid[lo-1]))
 return Math.exp(-7*f)*(1-f)
}

function prepare(buffer:AudioBuffer,track:Score){
 const {loopStart,loopEnd}=track
 const rate=buffer.sampleRate,start=Math.round(loopStart*rate),end=Math.round(loopEnd*rate)
 const n=Math.round(.006*rate)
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

export function overdrive(w:World,offset:number,track:Score=standard){
 const {cues}=track
 const audio=w.audio,ctx=audio?.ctx,bus=audio?.musicBus
 const abort=new AbortController(),deadline=performance.now()+5000
 let loaded:ReturnType<typeof prepare>|undefined
 let settled=!ctx||!bus,finished=false
 let cursor=Number.isFinite(offset)?Math.max(0,offset):0
 let active:{node:AudioBufferSourceNode;level:GainNode;eq:BiquadFilterNode;origin:number}|undefined
 let lastGear=0,shift=-1,previousGain=-1,previousEq=0
 async function load(){
  if(!ctx||!bus||ctx.state==='closed')return
  if(track.read){
   try{
    const raw=await track.read(abort.signal)
    if(abort.signal.aborted)return
    const decoded=await ctx.decodeAudioData(raw)
    if(!abort.signal.aborted)loaded=prepare(decoded,track)
   }catch{/* Keep driving if the exclusive score is offline. */}
   return
  }
  for(const ext of ['opus','m4a']){
   if(abort.signal.aborted)return
   try{
    const response=await sceneFetch(base+'crossing/diablo/drift-night.'+ext,{signal:abort.signal})
    if(!response.ok)continue
    const raw=await response.arrayBuffer()
    if(abort.signal.aborted)return
    const decoded=await ctx.decodeAudioData(raw)
    if(!abort.signal.aborted)loaded=prepare(decoded,track)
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
  const drive=chase?(.38+.12*speed-(throttle?.035:0)):.55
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
 return {ready,tick,time,cues,
  skip(){if(!finished&&time()<cues.gameplay){release(.018);cursor=cues.gameplay}},
  pause(){release(.012)},dispose(){finishOnce(.015)}}
}
