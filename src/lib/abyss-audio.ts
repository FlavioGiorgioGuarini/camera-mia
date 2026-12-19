import {sceneFetch} from './crossing/scene-fetch'
import {switchBus,scoreBus,playing,toggle} from './audio'
import {base} from './base'
import {leviathanCall} from './abyss-voice.ts'

const effects={
 snap:[182,29,.63,.94,1],splash:[84,32,1.3,.65,1],fire:[570,97,.22,.46,.64],
 hit:[270,39,.32,.6,.4],bite:[163,27,.56,.84,.83],
 evade:[93,294,.28,.36,.78],clear:[214,39,.72,.44,.96]
}

// Coordinates are already in camera space. Move the creature's own effects
// together, leaving the stereo recording and the player's weapon untouched.
function pursuit(ctx:AudioContext,bus:GainNode){
 const muffler=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
 const pulse=ctx.createOscillator(),level=ctx.createGain()
 muffler.connect(pan).connect(gain).connect(bus)
 pulse.type='triangle';level.gain.value=0
 pulse.connect(level).connect(muffler);pulse.start()
 let stamp=-1
 return {
  input:muffler,
  follow(x:number,z:number,alarm:number,time:number){
   const now=ctx.currentTime
   if(now-stamp<1/30)return
   stamp=now
   const distance=Math.max(1,Math.hypot(x,z)),near=Math.max(0,1-distance/46)
   pan.pan.setTargetAtTime(Math.max(-.92,Math.min(.92,1.85*x/distance)),now,.055)
   gain.gain.setTargetAtTime(.42+.58*near,now,.08)
   muffler.frequency.setTargetAtTime(460+3500*near*near,now,.08)
   // A double thump on the active game clock, swelling as the jaws spread.
   const phase=time%.84
   const beat=Math.max(0,1-Math.abs(phase-.1)*11,.62-Math.abs(phase-.28)*7)
   pulse.frequency.setTargetAtTime(63+12*near+19*beat,now,.033)
   level.gain.setTargetAtTime(alarm*(.085+.37*beat),now,.04)
  },
  dispose(){
   pulse.stop();pulse.disconnect();level.disconnect()
   muffler.disconnect();pan.disconnect();gain.disconnect()
  }
 }
}

// Use the same music and effects controls as the studio. A single decoded
// recording runs through the fall, reveal, combat and death animation.
export function abyssAudio(signal:AbortSignal){
 let music=scoreBus(),fx=switchBus()
 let track:AudioBuffer|undefined,source:AudioBufferSourceNode|undefined
 let offset=0,stamp=0,live=false,paused=false,restore=false,request:Promise<void>|undefined
 const sounds=new Set<AudioScheduledSourceNode>()
 let creature:ReturnType<typeof pursuit>|undefined,noiseBuffer:AudioBuffer|undefined
 const calls:Partial<Record<'roar'|'sink',AudioBuffer>>={}
 // Split the two renders across idle periods. A fast entry can still
 // request the missing buffer synchronously and never misses a cue.
 function warmCall(event:'roar'|'sink'){
  if(signal.aborted||!fx||calls[event])return
  const fill=()=>{
   if(signal.aborted)return
   if(fx)calls[event]??=leviathanCall(fx.ctx,event==='sink')
   if(event==='roar')warmCall('sink')
  }
  if(typeof requestIdleCallback==='function')requestIdleCallback(fill,{timeout:1600})
  else setTimeout(fill,140)
 }
 warmCall('roar')
 function silence(){
  if(!source||!music)return
  offset=(offset+music.ctx.currentTime-stamp)%source.buffer!.duration
  source.stop();source.disconnect();source=undefined
 }
 function play(){
  if(!track||!music||signal.aborted||source||!live||paused)return
  const {ctx,bus}=music
  source=ctx.createBufferSource();source.buffer=track;source.loop=true
  source.connect(bus);stamp=ctx.currentTime
  source.start(stamp,offset)
 }
 let attempts=0,after=0
 function prime(manual=false){
  if(!music||request||track||signal.aborted)return
  if(!manual&&(attempts>=3||performance.now()<after))return
  const {ctx}=music
  after=performance.now()+2500;attempts++
  request=sceneFetch(base+'abyss/horror-trailer-576252.mp3',{signal}).then(r=>{
   if(!r.ok)throw Error('OST '+r.status)
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).then(b=>{
   if(!signal.aborted){track=b;play()}
  }).catch(e=>{if(!signal.aborted)console.warn('Apalonbeats',e)}).finally(()=>{request=undefined})
 }
 prime()
 function follow(x:number,z:number,alarm:number,time:number){
  if(!fx||signal.aborted||paused||!live)return
  creature??=pursuit(fx.ctx,fx.bus)
  creature.follow(x,z,alarm,time)
 }
 function sound(event:keyof typeof effects|'roar'|'sink',side=0){
  if(!fx||signal.aborted||paused)return
  const {ctx,bus}=fx
  if(event==='roar'||event==='sink'){
   const call=ctx.createBufferSource()
   call.buffer=calls[event]??=leviathanCall(ctx,event==='sink')
   call.connect(creature?.input??bus)
   sounds.add(call)
   call.onended=()=>{sounds.delete(call);call.disconnect()}
   call.start()
   return
  }
  const [hz,end,d,len,noise]=effects[event]
  const now=ctx.currentTime
  const gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  const local=event==='evade'?ctx.createStereoPanner():undefined
  if(local){local.pan.value=.65*Math.sign(side);gain.connect(local).connect(bus)}
  else if(creature&&(event==='hit'||event==='bite'||event==='clear'))gain.connect(creature.input)
  else gain.connect(bus)
  filter.connect(gain);filter.type='lowpass'
  filter.frequency.setValueAtTime(event==='snap'?6800:hz*9,now)
  filter.frequency.exponentialRampToValueAtTime(end*4,now+d)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(len,now+.012)
  gain.gain.exponentialRampToValueAtTime(.001,now+d)
  // Reuse a single second of noise across shots, impacts and longer washes.
  if(!noiseBuffer){
   noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const x=noiseBuffer.getChannelData(0)
   for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1
  }
  const air=ctx.createBufferSource(),mix=ctx.createGain()
  air.buffer=noiseBuffer;air.loop=true;mix.gain.value=noise
  const tone=ctx.createOscillator(),level=ctx.createGain()
  tone.frequency.setValueAtTime(hz,now);tone.frequency.exponentialRampToValueAtTime(end,now+d)
  level.gain.value=.55;tone.connect(level).connect(filter)
  const sources:AudioScheduledSourceNode[]=[air,tone]
  air.connect(mix).connect(filter)
  let running=sources.length
  for(const s of sources){
   sounds.add(s);s.onended=()=>{
    sounds.delete(s);s.disconnect()
    if(!--running){filter.disconnect();level.disconnect();mix.disconnect();gain.disconnect();local?.disconnect()}
   }
   if(s===air)air.start(now,Math.random());else s.start(now)
   s.stop(now+d)
  }
 }
 function pause(on:boolean){
  paused=on
  if(on){silence();for(const n of sounds)n.stop();creature?.dispose();creature=undefined}
  else{prime();play()}
 }
 signal.addEventListener('abort',()=>{
  pause(true);track=undefined;noiseBuffer=undefined
  delete calls.roar;delete calls.sink
  if(restore&&!playing())toggle()
 },{once:true})
 return {sound,follow,pause,start(){
  if(live||signal.aborted)return
  // Preload starts after catch three. A muted or hidden room may not have
  // had a mixer then. Recheck on the actual gesture that starts the dive.
  music??=scoreBus()
  if(!fx){fx=switchBus();warmCall('roar')}
  restore=playing()
  if(restore)toggle()
  live=true;prime();play();sound('snap')
 },ready:()=>!music||!!track,retry:()=>prime(true),warm:()=>prime()}
}
