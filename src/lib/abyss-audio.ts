import {sceneFetch} from './crossing/scene-fetch'
import {switchBus,scoreBus,playing,toggle,tide} from './audio'
import {base} from './base'

// Use the same music and effects controls as the studio. A single decoded
// recording runs through the fall, reveal, combat and death animation.
export function abyssAudio(signal:AbortSignal){
 const music=scoreBus(),fx=switchBus()
 let track:AudioBuffer|undefined,source:AudioBufferSourceNode|undefined
 let offset=0,stamp=0,live=false,paused=false,restore=false,request:Promise<void>|undefined
 const sounds=new Set<AudioScheduledSourceNode>()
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
  after=performance.now()+2500;attempts++
  request=sceneFetch(base+'abyss/horror-trailer-576252.mp3',{signal}).then(r=>{
   if(!r.ok)throw Error('OST '+r.status)
   return r.arrayBuffer()
  }).then(data=>music.ctx.decodeAudioData(data)).then(b=>{
   if(!signal.aborted){track=b;play()}
  }).catch(e=>{if(!signal.aborted)console.warn('Apalonbeats',e)}).finally(()=>{request=undefined})
 }
 prime()
 function sound(event:'snap'|'splash'|'fire'|'roar'|'hit'|'bite'|'evade'|'sink'){
  if(!fx||signal.aborted||paused)return
  const {ctx,bus}=fx
  const [hz,end,d,len,noise]={
   snap:[182,29,.63,.94,1],splash:[84,32,1.3,.65,1],fire:[570,97,.22,.46,.64],
   roar:[121,31,1.68,.78,.85],hit:[270,39,.32,.6,.4],bite:[163,27,.56,.84,.83],
   evade:[93,294,.28,.36,.78],sink:[105,19,2.4,.74,.72]
  }[event]
  const now=ctx.currentTime,width=event==='roar'||event==='sink'
  const gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  gain.connect(bus);filter.connect(gain);filter.type='lowpass'
  filter.frequency.setValueAtTime(event==='snap'?6800:hz*9,now)
  filter.frequency.exponentialRampToValueAtTime(end*4,now+d)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(len,now+(width?.22:.012))
  gain.gain.exponentialRampToValueAtTime(.001,now+d)
  const data=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),x=data.getChannelData(0)
  for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*noise
  const air=ctx.createBufferSource();air.buffer=data
  const sources:AudioScheduledSourceNode[]=[air]
  for(const n of width?[1,1.035,1.498]:[1]){
   const tone=ctx.createOscillator(),level=ctx.createGain()
   tone.type=width?'sawtooth':'sine'
   tone.frequency.setValueAtTime(hz*n,now);tone.frequency.exponentialRampToValueAtTime(end*n,now+d)
   level.gain.value=width?.24:.55;tone.connect(level).connect(filter);sources.push(tone)
  }
  air.connect(filter)
  for(const s of sources){
   sounds.add(s);s.onended=()=>{sounds.delete(s);s.disconnect()};s.start(now);s.stop(now+d)
  }
 }
 function pause(on:boolean){
  paused=on
  if(on){silence();for(const n of sounds)n.stop()}
  else{prime();play()}
 }
 signal.addEventListener('abort',()=>{
  pause(true);track=undefined
  if(restore&&!playing())toggle()
 },{once:true})
 return {sound,pause,start(){
  if(live)return
  restore=playing()
  if(restore)toggle()
  live=true;tide('away');prime();play();sound('snap')
 },ready:()=>!music||!!track,retry:()=>prime(true),warm:()=>prime()}
}
