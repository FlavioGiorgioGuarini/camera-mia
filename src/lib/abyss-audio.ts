import {sceneFetch} from './crossing/scene-fetch'
import {switchBus,scoreBus,playing,toggle} from './audio'
import {base} from './base'
import {leviathanCall} from './abyss-voice.ts'

const effects={
 undertow:[126,36,.57,.27,.68],
 snap:[182,29,.63,.94,1],splash:[84,32,1.3,.65,1],fire:[570,97,.22,.46,.64],
 hit:[270,39,.32,.6,.4],bite:[163,27,.56,.84,.83],
 evade:[93,294,.28,.36,.78],clear:[214,39,.72,.44,.96]
}

type Location=()=>{x:number;z:number}
const bearing=(x:number,distance:number)=>Math.max(-.92,Math.min(.92,1.85*x/distance))
function locate(read:Location){
 const {x,z}=read()
 return bearing(x,Math.max(1,Math.hypot(x,z)))
}

// Keep the creature's voice and pulse together. A strike stays with the
// spray instead. Sum the stereo paths before the shared water filter and
// distance gain so both retain the same underwater colour and level.
function pursuit(ctx:AudioContext,bus:GainNode){
 const muffler=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
 const pulse=ctx.createOscillator(),level=ctx.createGain(),input=ctx.createGain()
 const strikes=new Map<StereoPannerNode,Location>()
 input.channelCount=1;input.channelCountMode='explicit'
 input.connect(pan).connect(muffler).connect(gain).connect(bus)
 pulse.type='triangle';level.gain.value=0
 pulse.connect(level).connect(input);pulse.start()
 const started=ctx.currentTime
 let stamp=-1,epoch=0,next=-1,hz=-1,amplitude=-1
 function point(at:number,phase:number,near:number,alarm:number){
  const beat=Math.max(0,1-Math.abs(phase-.1)*11,.62-Math.abs(phase-.28)*7)
  const pitch=63+12*near+19*beat,volume=alarm*(.085+.37*beat)
  // An unchanged setTargetAtTime would continue the same exponential.
  if(pitch!==hz)pulse.frequency.setTargetAtTime(pitch,at,.033)
  if(volume!==amplitude)level.gain.setTargetAtTime(volume,at,.04)
  hz=pitch;amplitude=volume
 }
 // One heartbeat spans 28 control points. Queue two frames ahead of a
 // 30 Hz display so the render loop never has to sample a narrow peak.
 function heartbeat(now:number,time:number,near:number,alarm:number){
  const reset=Math.abs(now-time-epoch)>.075||epoch+next*.03<now-.005
  if(next>=0&&(!alarm||reset)){
   pulse.frequency.cancelScheduledValues?.(now)
   level.gain.cancelScheduledValues?.(now)
   next=hz=amplitude=-1
   if(!alarm)level.gain.setTargetAtTime(0,now,.04)
  }
  if(!alarm)return
  if(next<0){
   epoch=now-time
   point(now,time%.84,near,alarm)
   next=Math.floor(time/.03+1e-6)+1
  }
  while(epoch+next*.03<=now+.075){
   point(Math.max(now,epoch+next*.03),next%28*.03,near,alarm)
   next++
  }
 }
 return {
  input,
  anchor(node:StereoPannerNode,read:Location){
   strikes.set(node,read)
   node.connect(muffler)
   return ()=>strikes.delete(node)
  },
  follow(x:number,z:number,alarm:number,time:number){
   const now=ctx.currentTime
   const distance=Math.max(1,Math.hypot(x,z)),near=Math.max(0,1-distance/46)
   // Start in the bass register even if the alarm is initially silent.
   if(stamp<0)pulse.frequency.setValueAtTime(63+12*near,now)
   heartbeat(now,time,near,alarm)
   const bucket=Math.floor((now-started)*30+.5)
   if(bucket===stamp)return
   const side=bearing(x,distance)
   for(const [node,read] of strikes)node.pan.setTargetAtTime(locate(read),now,.022)
   const volume=.42+.58*near,cutoff=460+3500*near*near
   // Enter or resume at the actual bearing, then smooth subsequent motion.
   if(stamp<0){
    pan.pan.setValueAtTime(side,now)
    gain.gain.setValueAtTime(volume,now)
    muffler.frequency.setValueAtTime(cutoff,now)
   }else{
    pan.pan.setTargetAtTime(side,now,.055)
    gain.gain.setTargetAtTime(volume,now,.08)
    muffler.frequency.setTargetAtTime(cutoff,now,.08)
   }
   stamp=bucket
  },
  dispose(){
   for(const node of strikes.keys())node.disconnect()
   strikes.clear();input.disconnect()
   pulse.stop();pulse.disconnect();level.disconnect()
   muffler.disconnect();pan.disconnect();gain.disconnect()
  }
 }
}

// Use the same music and effects controls as the studio. A single decoded
// recording runs through the fall, reveal, combat and death animation.
export function abyssAudio(signal:AbortSignal){
 let outer=false,music=scoreBus(),fx=switchBus()
 let track:AudioBuffer|undefined,source:AudioBufferSourceNode|undefined
 let offset=0,stamp=0,live=false,paused=false,restore=false,request:Promise<void>|undefined
 const sounds=new Set<AudioScheduledSourceNode>()
 let creature:ReturnType<typeof pursuit>|undefined,noiseBuffer:AudioBuffer|undefined
 const calls:Partial<Record<'roar'|'sink',AudioBuffer>>={}
 type Cry={buffer:AudioBuffer;offset:number;stamp:number;node?:AudioBufferSourceNode;rise?:GainNode}
 const cries=new Set<Cry>()
 const pose={x:0,z:-46,alarm:0,time:0}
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
  if(outer||!track||!music||signal.aborted||source||!live||paused)return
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
  pose.x=x;pose.z=z;pose.alarm=alarm;pose.time=time
  creature??=pursuit(fx.ctx,fx.bus)
  creature.follow(x,z,alarm,time)
 }
 // Keep an independent read head for each overlapping call. The stereo
 // score and the short weapon / impact transients have separate lifetimes.
 function speak(cry:Cry){
  if(!fx||signal.aborted||paused)return
  const {ctx,bus}=fx
  const node=ctx.createBufferSource()
  cry.node=node;cry.stamp=ctx.currentTime
  node.buffer=cry.buffer
  const destination=creature?.input??bus
  // The read head can land on a non-zero sample. Ease in just the
  // resumed fragment, keeping the attack of a new call intact.
  const rise=cry.rise=cry.offset>0?ctx.createGain():undefined
  if(rise){
   rise.gain.setValueAtTime(0,cry.stamp)
   rise.gain.linearRampToValueAtTime(1,cry.stamp+.006)
   node.connect(rise).connect(destination)
  }else node.connect(destination)
  node.onended=()=>{node.disconnect();rise?.disconnect();if(cry.node===node)cries.delete(cry)}
  node.start(cry.stamp,cry.offset)
 }
 function holdCalls(){
  for(const cry of cries){
   const node=cry.node
   if(!node||!fx)continue
   cry.offset+=Math.max(0,fx.ctx.currentTime-cry.stamp)
   cry.node=undefined;node.onended=null
   node.stop();node.disconnect();cry.rise?.disconnect()
   if(cry.offset>=cry.buffer.duration)cries.delete(cry)
  }
 }
 function sound(event:keyof typeof effects|'roar'|'sink',origin:number|Location=0){
  if(!fx||signal.aborted||paused)return
  const {ctx,bus}=fx
  if(event==='roar'||event==='sink'){
   const buffer=calls[event]??=leviathanCall(ctx,event==='sink')
   const cry={buffer,stamp:0,offset:0}
   cries.add(cry);speak(cry)
   return
  }
  const [hz,end,d,len,noise]=effects[event]
  const now=ctx.currentTime
  const gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  const spatial=typeof origin==='function'&&(event==='fire'||event==='hit')
  const local=event==='evade'||event==='undertow'||spatial?ctx.createStereoPanner():undefined
  let release:(()=>void)|undefined
  if(local){
   local.pan.value=typeof origin==='number'?.65*Math.sign(origin):locate(origin)
   gain.connect(local)
   if(creature&&event==='hit'&&typeof origin==='function')release=creature.anchor(local,origin)
   else local.connect(bus)
  }
  else if(creature&&(event==='hit'||event==='bite'||event==='clear'))gain.connect(creature.input)
  else gain.connect(bus)
  filter.connect(gain);filter.type='lowpass'
  filter.frequency.setValueAtTime(event==='snap'?6800:hz*9,now)
  filter.frequency.exponentialRampToValueAtTime(end*4,now+d)
  // The unpanned mono shot previously fed both speakers at unity.
  // Match that total power through the equal-power stereo panner.
  const trim=local&&event==='fire'?Math.SQRT2:1
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(len*trim,now+.012)
  gain.gain.exponentialRampToValueAtTime(.001*trim,now+d)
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
    if(!--running){release?.();filter.disconnect();level.disconnect();mix.disconnect();gain.disconnect();local?.disconnect()}
   }
   if(s===air)air.start(now,Math.random());else s.start(now)
   s.stop(now+d)
  }
 }
 function pause(on:boolean){
  if(paused===on)return
  paused=on
  if(on){
   silence();holdCalls()
   for(const n of sounds)n.stop()
   creature?.dispose();creature=undefined
  }else if(!signal.aborted){
   if(cries.size){
    follow(pose.x,pose.z,pose.alarm,pose.time)
    for(const cry of cries)speak(cry)
   }
   prime();play()
  }
 }
 signal.addEventListener('abort',()=>{
  pause(true);cries.clear();track=undefined;noiseBuffer=undefined
  delete calls.roar;delete calls.sink
  if(restore&&!playing())toggle()
 },{once:true})
 return {sound,follow,pause,transform(){
  outer=true;silence()
  if(music)return {ctx:music.ctx,musicBus:music.bus}
 },start(){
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
